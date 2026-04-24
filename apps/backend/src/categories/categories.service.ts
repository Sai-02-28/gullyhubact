import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  findAll(industryId?: string) {
    return this.prisma.category.findMany({
      where: industryId ? { industryId } : undefined,
      include: { industry: { select: { id: true, name: true } }, parent: { select: { id: true, name: true } }, _count: { select: { capabilities: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const c = await this.prisma.category.findUnique({ where: { id }, include: { industry: true, parent: true, capabilities: true } });
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  async create(data: { name: string; industryId: string; parentId?: string }) {
    const dup = await this.prisma.category.findUnique({ where: { name_industryId: { name: data.name, industryId: data.industryId } } });
    if (dup) throw new ConflictException('Category already exists in this industry');
    return this.prisma.category.create({ data, include: { industry: true, parent: true } });
  }

  async update(id: string, data: { name?: string; industryId?: string; parentId?: string }) {
    await this.findOne(id);
    return this.prisma.category.update({ where: { id }, data, include: { industry: true, parent: true } });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.category.delete({ where: { id } });
  }
}
