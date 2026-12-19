import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ProvinceEntity } from "./entities/province.entity.js";
import { WardEntity } from "../ward/entities/ward.entity.js";

@Injectable()
export class ProvinceService {
    constructor(
        @InjectRepository(ProvinceEntity)
        private readonly provinceRepository: Repository<ProvinceEntity>
    ) {}

    async findAll() {
        return this.provinceRepository
            .createQueryBuilder('province')
            .leftJoin(
                WardEntity,
                'ward',
                'ward.provinceId = province.id'
            )
            .select([
                'province.id AS id',
                'province.code AS code',
                'province.name AS name',
            ])
            .addSelect('COUNT(ward.id)', 'wardCount')
            .groupBy('province.id')
            .getRawMany();
    }

    async findOne(id: number) {
        return this.provinceRepository.findOne({
            where: { id },
        });
    }
}