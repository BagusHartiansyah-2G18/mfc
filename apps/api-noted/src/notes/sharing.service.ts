import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotesService } from './notes.service';
import { UpdateNoteSharingDto } from './dto/sharing.dto';
import { QuerySubNoteDto } from './dto/note.dto';
import { AuthenticatedUser, extractUserFromAuthHeader } from '../auth/jwt-auth.guard';

@Injectable()
export class SharingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notesService: NotesService,
  ) {}

  // 1. Ambil catatan yang dibagikan secara khusus ke saya (Shared with Me)
  async getSharedWithMe(user: AuthenticatedUser) {
    // Cari catatan di mana pengguna terdaftar sebagai kolaborator atau penerima akses form
    const notes = await this.prisma.judulNote.findMany({
      where: {
        OR: [
          {
            collaborators: {
              some: { userId: user.id },
            },
          },
          {
            dynamicForms: {
              some: {
                accessRules: {
                  some: { friendUserId: user.id },
                },
              },
            },
          },
        ],
        NOT: {
          kdMember: user.kdMember,
        },
      },
      include: {
        collaborators: true,
        files: true,
        dynamicForms: {
          select: { id: true, tujuan: true, sharingMode: true, isLocked: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return {
      success: true,
      data: notes,
      count: notes.length,
    };
  }

  // 2. Ambil katalog catatan terbuka untuk publik (Public Catalog)
  async getPublicCatalog() {
    const publicNotes = await this.prisma.judulNote.findMany({
      where: {
        sharingMode: 'PUBLIC',
      },
      include: {
        files: true,
        dynamicForms: {
          where: { sharingMode: 'PUBLIC' },
          select: { id: true, tujuan: true, shareSlug: true, isLocked: true },
        },
        _count: {
          select: { dynamicForms: true, files: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      data: publicNotes,
      count: publicNotes.length,
    };
  }

  // 3. Perbarui pengaturan publikasi catatan
  async updateNoteSharing(
    kdJudul: string,
    dto: UpdateNoteSharingDto,
    user: AuthenticatedUser
  ) {
    const note = await this.prisma.judulNote.findFirst({
      where: { kdJudul, kdMember: user.kdMember },
    });
    if (!note && user.role !== 'Super Administrator') {
      throw new NotFoundException(`Catatan #${kdJudul} tidak ditemukan atau Anda bukan pemilik.`);
    }

    const updated = await this.prisma.judulNote.update({
      where: { id: note?.id },
      data: {
        sharingMode: dto.sharingMode,
        publikasi: dto.sharingMode === 'PUBLIC',
        shareElements: dto.shareElements ? (dto.shareElements as any) : undefined,
      },
    });

    return {
      success: true,
      message: `Publikasi catatan berhasil diubah ke mode ${dto.sharingMode}.`,
      data: updated,
    };
  }

  // 4. Ambil turunan level selanjutnya untuk catatan publik (Public Catalog Sub-Notes)
  async getPublicSubNotes(query: QuerySubNoteDto) {
    const { kdJudul, kdMember, id } = query;
    if (!kdJudul && !id) {
      throw new BadRequestException('Parameter kdJudul atau id wajib disertakan.');
    }

    const includeRelations = {
      files: true,
      collaborators: true,
      approvals: true,
      transactions: { orderBy: { trxDate: 'desc' as const } },
      checklists: { orderBy: { orderSeq: 'asc' as const } },
      dynamicForms: {
        where: { sharingMode: 'PUBLIC' },
        select: { id: true, tujuan: true, shareSlug: true, isLocked: true },
      },
    };

    let currentNote: any = null;

    // Strategi 1: Cari berdasarkan ID unik (UUID global) jika disediakan
    if (id) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: {
          id,
          OR: [{ sharingMode: 'PUBLIC' }, { publikasi: true }],
        },
        include: includeRelations,
      });

      // Fallback jika mode sharing belum tersinkron di field
      if (!currentNote) {
        currentNote = await this.prisma.judulNote.findFirst({
          where: { id },
          include: includeRelations,
        });
      }
    }

    // Strategi 2: Cari berdasarkan pasangan unik [kdJudul, kdMember]
    if (!currentNote && kdJudul && kdMember) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: {
          kdJudul,
          kdMember,
          OR: [{ sharingMode: 'PUBLIC' }, { publikasi: true }],
        },
        include: includeRelations,
      });

      if (!currentNote) {
        currentNote = await this.prisma.judulNote.findFirst({
          where: { kdJudul, kdMember },
          include: includeRelations,
        });
      }
    }

    // Strategi 3: Cari berdasarkan kdJudul dengan prioritas utama catatan yang berstatus PUBLIC
    if (!currentNote && kdJudul) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: {
          kdJudul,
          OR: [{ sharingMode: 'PUBLIC' }, { publikasi: true }],
        },
        include: includeRelations,
      });

      // Fallback terakhir: Ambil catatan dengan kdJudul tersebut
      if (!currentNote) {
        currentNote = await this.prisma.judulNote.findFirst({
          where: { kdJudul },
          include: includeRelations,
        });
      }
    }

    if (!currentNote) {
      throw new NotFoundException(`Catatan publik #${id || kdJudul} tidak ditemukan.`);
    }

    // Bangun rantai silsilah induk
    const breadcrumbChain = await this.buildPublicBreadcrumbChain(currentNote);

    // Ambil anak langsung (Tingkat N+1) dengan isolasi kepemilikan kdMember
    const childTingkat = currentNote.tingkat + 1;
    let directChildren = await this.prisma.judulNote.findMany({
      where: {
        kdMember: currentNote.kdMember,
        parentKdJudul: currentNote.kdJudul,
        NOT: { status: 'ARCHIVED' },
      },
      include: includeRelations,
      orderBy: { kdJudul: 'asc' },
    });
    if (directChildren.length === 0) {
      directChildren = await this.prisma.judulNote.findMany({
        where: {
          kdMember: currentNote.kdMember,
          tingkat: childTingkat,
          NOT: { status: 'ARCHIVED' },
          OR: [
            { parentKdJudul: currentNote.kdJudul },
            { kdJudul: { startsWith: childTingkat === 1 ? `${currentNote.kdJudul}MFC` : `${currentNote.kdJudul}#` } },
          ],
        },
        include: includeRelations,
        orderBy: { kdJudul: 'asc' },
      });
    }

    return {
      success: true,
      data: {
        current: currentNote,
        induk: breadcrumbChain,
        sub: directChildren,
      },
    };
  }

  private async buildPublicBreadcrumbChain(target: any) {
    const chain = [target];
    let curr = target;
    const seen = new Set<string>([String(target.id || target.kdJudul)]);

    while (curr.parentKdJudul || curr.tingkat > 0) {
      let parentCode = curr.parentKdJudul;
      if (!parentCode) {
        if (curr.kdJudul.includes('#')) {
          const parts = curr.kdJudul.split('#');
          parts.pop();
          parentCode = parts.join('#');
        } else if (curr.kdJudul.includes('MFC')) {
          parentCode = curr.kdJudul.split('MFC')[0];
        }
      }
      if (!parentCode) break;

      const parentNote = await this.prisma.judulNote.findFirst({
        where: { kdJudul: parentCode, kdMember: curr.kdMember },
        select: { id: true, kdJudul: true, judul: true, ringkasan: true, tingkat: true, kdMember: true, parentKdJudul: true, status: true, progress: true },
      });
      if (!parentNote) break;
      const key = String((parentNote as any).id || parentNote.kdJudul);
      if (seen.has(key)) break;
      seen.add(key);
      chain.unshift(parentNote);
      curr = parentNote;
    }
    return chain;
  }

  // 5. Endpoint Halaman Catatan Mandiri (Di Luar Dashboard):
  // Menangani Mode Publik (bebas tanpa login, no CRUD) dan Mode Khusus (anggota bisa CRUD hingga level bawahnya saja)
  async getNoteDetail(kdJudul: string, authHeader?: string) {
    if (!kdJudul) {
      throw new BadRequestException('Parameter kdJudul wajib disertakan.');
    }

    // Ekstraksi user jika ada Authorization Bearer token
    const user = extractUserFromAuthHeader(authHeader);

    // Ambil catatan dengan prioritas: jika user login, prioritaskan milik user, jika guest prioritaskan publik
    let currentNote = null;
    if (user?.kdMember) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: { kdJudul, kdMember: user.kdMember },
        include: {
          files: true,
          collaborators: true,
          approvals: true,
          transactions: { orderBy: { trxDate: 'desc' } },
          checklists: { orderBy: { orderSeq: 'asc' } },
          dynamicForms: {
            select: { id: true, tujuan: true, shareSlug: true, isLocked: true },
          },
        },
      });
    }

    if (!currentNote) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: {
          kdJudul,
          OR: [{ sharingMode: 'PUBLIC' }, { publikasi: true }],
        },
        include: {
          files: true,
          collaborators: true,
          approvals: true,
          transactions: { orderBy: { trxDate: 'desc' } },
          checklists: { orderBy: { orderSeq: 'asc' } },
          dynamicForms: {
            select: { id: true, tujuan: true, shareSlug: true, isLocked: true },
          },
        },
      });
    }

    if (!currentNote) {
      currentNote = await this.prisma.judulNote.findFirst({
        where: { kdJudul },
        include: {
          files: true,
          collaborators: true,
          approvals: true,
          transactions: { orderBy: { trxDate: 'desc' } },
          checklists: { orderBy: { orderSeq: 'asc' } },
          dynamicForms: {
            select: { id: true, tujuan: true, shareSlug: true, isLocked: true },
          },
        },
      });
    }

    if (!currentNote) {
      throw new NotFoundException(`Catatan #${kdJudul} tidak ditemukan.`);
    }

    // Evaluasi Hak Akses Cabang
    const perm = await this.notesService.checkBranchPermission(currentNote, user);
    const isPublic = currentNote.sharingMode === 'PUBLIC';

    // Jika catatan bukan Publik DAN pengguna bukan anggota yang diizinkan: tolak akses
    if (!isPublic && perm.role === 'GUEST' && !perm.canEdit) {
      throw new ForbiddenException(
        'Catatan ini bersifat khusus / terbatas. Silakan masuk dengan akun anggota yang diizinkan untuk mengakses dokumen ini.'
      );
    }

    // Bangun rantai silsilah induk
    const breadcrumbChain = await this.buildPublicBreadcrumbChain(currentNote);

    // Ambil direct children (Tingkat N+1) yang aktif (bukan ARCHIVED) dengan isolasi kdMember
    const childTingkat = currentNote.tingkat + 1;
    let directChildren = await this.prisma.judulNote.findMany({
      where: {
        kdMember: currentNote.kdMember,
        parentKdJudul: kdJudul,
        NOT: { status: 'ARCHIVED' },
      },
      include: {
        files: true,
        collaborators: true,
        checklists: { orderBy: { orderSeq: 'asc' } },
      },
      orderBy: { kdJudul: 'asc' },
    });
    if (directChildren.length === 0) {
      directChildren = await this.prisma.judulNote.findMany({
        where: {
          kdMember: currentNote.kdMember,
          tingkat: childTingkat,
          NOT: { status: 'ARCHIVED' },
          OR: [
            { parentKdJudul: kdJudul },
            { kdJudul: { startsWith: childTingkat === 1 ? `${kdJudul}MFC` : `${kdJudul}#` } },
          ],
        },
        include: {
          files: true,
          collaborators: true,
          checklists: { orderBy: { orderSeq: 'asc' } },
        },
        orderBy: { kdJudul: 'asc' },
      });
    }

    return {
      success: true,
      data: {
        current: currentNote,
        induk: breadcrumbChain,
        sub: directChildren,
        permissions: {
          canEdit: perm.canEdit,
          canDelete: perm.canDelete,
          canAddChild: perm.canAddChild,
          role: perm.role,
          isPublic,
          assignedAtKdJudul: perm.assignedAtKdJudul,
          isLoggedIn: Boolean(user),
          currentUser: user ? { id: user.id, email: user.email, role: user.role } : null,
        },
      },
    };
  }
}
