import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class IndustriesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.industry.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { categories: true } } } });
  }

  async findOne(id: string) {
    const i = await this.prisma.industry.findUnique({ where: { id }, include: { categories: { include: { capabilities: true } } } });
    if (!i) throw new NotFoundException('Industry not found');
    return i;
  }

  async create(name: string) {
    const exists = await this.prisma.industry.findUnique({ where: { name } });
    if (exists) throw new ConflictException('Industry name already exists');
    return this.prisma.industry.create({ data: { name } });
  }

  async update(id: string, name: string) {
    await this.findOne(id);
    const dup = await this.prisma.industry.findFirst({ where: { name, NOT: { id } } });
    if (dup) throw new ConflictException('Industry name already exists');
    return this.prisma.industry.update({ where: { id }, data: { name } });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.industry.delete({ where: { id } });
  }
}
