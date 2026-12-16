import { Injectable, BadRequestException, NotFoundException, ServiceUnavailableException, ForbiddenException } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { InviteFriendDto, RespondFriendDto } from './dto/friends.dto';
import { AuthenticatedUser } from '../auth/jwt-auth.guard';

interface RegisteredUserRecord {
  id: string;
  username: string;
  name: string;
  email: string;
  status: string;
  role?: {
    id?: string;
    name?: string;
  } | null;
  profile?: {
    department?: string | null;
    jobTitle?: string | null;
    avatarUrl?: string | null;
  } | null;
}

@Injectable()
export class FriendsService {
  constructor(private readonly prisma: PrismaService) {}

  private getUserApiBases(): string[] {
    if (process.env.API_USER_URL) {
      return [process.env.API_USER_URL.replace(/\/$/, '')];
    }
    return ['http://api:3001/api', 'http://host.docker.internal:3001/api', 'http://localhost:3001/api'];
  }

  private getJwtSecret(): string {
    const raw = process.env.JWT_SECRET || 'bgs-microfe-enterprise-secret-key-2026';
    return raw.replace(/^["']|["']$/g, '').trim();
  }

  private createServiceToken(): string {
    const secret = this.getJwtSecret();
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(
      JSON.stringify({
        id: 'svc-api-noted',
        email: 'svc-api-noted@internal',
        role: 'Service',
        permissions: ['users:view'],
        iss: 'api-noted',
        aud: 'api',
        exp: Math.floor(Date.now() / 1000) + 60,
      })
    ).toString('base64url');
    const signature = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
    return `${header}.${body}.${signature}`;
  }

  private async fetchRegisteredUsers(query = ''): Promise<RegisteredUserRecord[]> {
    const trimmed = query.trim();
    const qs = trimmed
      ? `search=${encodeURIComponent(trimmed)}&status=active&limit=10`
      : `status=active&limit=10`;

    let lastError: unknown = null;
    let lastAuthError: string | null = null;
    for (const base of this.getUserApiBases()) {
      const url = `${base}/users?${qs}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${this.createServiceToken()}`,
            'X-Internal-Service': 'api-noted',
          },
          signal: controller.signal,
        });
        if (res.status === 401 || res.status === 403) {
          const bodyText = await res.text().catch(() => '');
          lastAuthError = `HTTP ${res.status} dari ${base}/users${bodyText ? `: ${bodyText.slice(0, 180)}` : ''}`;
          continue;
        }
        if (!res.ok) {
          const bodyText = await res.text().catch(() => '');
          lastError = new Error(`HTTP ${res.status} dari ${url}${bodyText ? ` - ${bodyText.slice(0, 180)}` : ''}`);
          continue;
        }
        const json = (await res.json()) as { success?: boolean; data?: RegisteredUserRecord[] };
        if (json?.success && Array.isArray(json.data)) {
          return json.data;
        }
        lastError = new Error(`Respons layanan pengguna tidak valid dari ${url}`);
      } catch (err) {
        lastError = err;
      } finally {
        clearTimeout(timeout);
      }
    }

    if (lastAuthError) {
      throw new ServiceUnavailableException(
        `Layanan verifikasi pengguna menolak autentikasi layanan antar-API. Pastikan JWT_SECRET api dan api-noted sama. Detail: ${lastAuthError}`
      );
    }
    throw new ServiceUnavailableException(
      `Layanan verifikasi pengguna tidak dapat dijangkau${lastError instanceof Error ? `: ${lastError.message}` : '.'}`
    );
  }

  // 0. Cari & Verifikasi Pengguna Terdaftar (untuk autocomplete, pilih cepat & validasi sebelum invite)
  async lookupUsers(currentUser: AuthenticatedUser, query = '') {
    const trimmed = query.trim();
    const candidates = await this.fetchRegisteredUsers(trimmed);
    const filtered = candidates
      .filter(
        (u) =>
          u.id !== currentUser.id &&
          u.email?.toLowerCase() !== currentUser.email.toLowerCase() &&
          u.status === 'active'
      )
      .map((u) => ({
        id: u.id,
        username: u.username,
        name: u.name,
        email: u.email,
        status: u.status,
        role: u.role?.name || 'User',
        department: u.profile?.department || null,
        jobTitle: u.profile?.jobTitle || null,
      }));

    return {
      success: true,
      data: filtered,
    };
  }

  // 1. Ambil seluruh daftar rekan terhubung (Friends List)
  async getFriends(user: AuthenticatedUser) {
    const friends = await this.prisma.userFriend.findMany({
      where: {
        OR: [{ userId: user.id }, { friendId: user.id }],
        aktif: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Petakan ke perspektif pengguna (agar selalu mengembalikan info teman)
    const normalized = friends.map((f) => {
      const isMeRequester = f.userId === user.id;
      return {
        id: f.id,
        friendUserId: isMeRequester ? f.friendId : f.userId,
        friendName: isMeRequester ? f.friendName : 'Rekan Pengguna',
        friendEmail: f.friendEmail,
        status: f.status,
        isRequester: isMeRequester,
        createdAt: f.createdAt,
      };
    });

    return {
      success: true,
      data: normalized,
      count: normalized.length,
    };
  }

  // 2. Hubungkan rekan baru (Wajib terverifikasi di layanan User Management)
  async inviteFriend(user: AuthenticatedUser, dto: InviteFriendDto) {
    const identifier = (dto.friendEmail || '').trim().toLowerCase();
    if (!identifier) {
      throw new BadRequestException('Email atau username rekan wajib diisi.');
    }

    if (identifier === user.email.toLowerCase()) {
      throw new BadRequestException('Anda tidak dapat menambahkan diri sendiri sebagai rekan.');
    }

    const candidates = await this.fetchRegisteredUsers(identifier);
    const matchedUser = candidates.find(
      (u) =>
        u.email?.toLowerCase() === identifier ||
        u.username?.toLowerCase() === identifier
    );

    if (!matchedUser) {
      throw new NotFoundException(
        'Email atau username tidak terdaftar di sistem. Hanya pengguna terdaftar yang dapat ditambahkan.'
      );
    }

    if (matchedUser.status !== 'active') {
      throw new BadRequestException(
        'Akun pengguna tersebut sedang tidak aktif dan tidak dapat ditambahkan sebagai rekan.'
      );
    }

    if (
      matchedUser.id === user.id ||
      matchedUser.email.toLowerCase() === user.email.toLowerCase()
    ) {
      throw new BadRequestException('Anda tidak dapat menambahkan diri sendiri sebagai rekan.');
    }

    const friendId = matchedUser.id;
    const friendEmail = matchedUser.email;
    const friendName = dto.friendName?.trim() || matchedUser.name;

    // Cek apakah sudah ada hubungan pertemanan
    const existing = await this.prisma.userFriend.findFirst({
      where: {
        OR: [
          { userId: user.id, friendId },
          { userId: friendId, friendId: user.id },
          { userId: user.id, friendEmail },
        ],
      },
    });

    if (existing) {
      if (!existing.aktif) {
        const reactivated = await this.prisma.userFriend.update({
          where: { id: existing.id },
          data: {
            friendId,
            friendName,
            friendEmail,
            aktif: true,
            status: 'ACCEPTED',
          },
        });
        return {
          success: true,
          message: 'Relasi pertemanan berhasil diaktifkan kembali.',
          data: reactivated,
        };
      }
      return {
        success: true,
        message: 'Pengguna sudah berada di daftar rekan Anda.',
        data: existing,
      };
    }

    const created = await this.prisma.userFriend.create({
      data: {
        userId: user.id,
        friendId,
        friendName,
        friendEmail,
        status: 'ACCEPTED',
        aktif: true,
      },
    });

    return {
      success: true,
      message: `Rekan terverifikasi (${friendName}) berhasil ditambahkan ke Friends List.`,
      data: created,
    };
  }

  // 3. Konfirmasi / Respons Undangan
  async respondFriend(user: AuthenticatedUser, friendshipId: string, dto: RespondFriendDto) {
    const friendRel = await this.prisma.userFriend.findUnique({
      where: { id: friendshipId },
    });
    if (!friendRel) {
      throw new NotFoundException('Undangan pertemanan tidak ditemukan.');
    }
    if (friendRel.userId !== user.id && friendRel.friendId !== user.id) {
      throw new ForbiddenException('Anda tidak memiliki akses ke relasi pertemanan ini.');
    }
    // Yang boleh merespons undangan pending adalah penerima (friendId); requester boleh membatalkan.
    const isRecipient = friendRel.friendId === user.id;
    const isRequester = friendRel.userId === user.id;
    if (friendRel.status === 'PENDING' && !isRecipient && !isRequester) {
      throw new ForbiddenException('Anda tidak berhak merespons undangan ini.');
    }

    const updated = await this.prisma.userFriend.update({
      where: { id: friendshipId },
      data: {
        status: dto.status,
        aktif: dto.status === 'ACCEPTED',
      },
    });

    return {
      success: true,
      message: `Undangan pertemanan telah ${dto.status === 'ACCEPTED' ? 'diterima' : 'ditolak'}.`,
      data: updated,
    };
  }

  // 4. Hapus Rekan
  async removeFriend(user: AuthenticatedUser, friendshipId: string) {
    const friendRel = await this.prisma.userFriend.findUnique({
      where: { id: friendshipId },
    });
    if (!friendRel) {
      throw new NotFoundException('Relasi pertemanan tidak ditemukan.');
    }
    if (friendRel.userId !== user.id && friendRel.friendId !== user.id) {
      throw new ForbiddenException('Anda tidak memiliki akses ke relasi pertemanan ini.');
    }

    await this.prisma.userFriend.update({
      where: { id: friendshipId },
      data: { aktif: false, status: 'DECLINED' },
    });

    return {
      success: true,
      message: 'Rekan berhasil dihapus dari daftar pertemanan.',
    };
  }
}
