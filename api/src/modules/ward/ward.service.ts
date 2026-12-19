import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { WardEntity } from "./entities/ward.entity.js";
import { Repository } from "typeorm";
import { ProvinceEntity } from "../province/entities/province.entity.js";



@Injectable()
export class WardService {
    constructor(
        @InjectRepository(WardEntity)
        private readonly wardRepository: Repository<WardEntity>
    ) {}

   async findAll() {
        return this.wardRepository
            .createQueryBuilder('ward')
            .leftJoin(
                ProvinceEntity,
                'province',
                'province.id = ward.provinceId'
            )
            .select([
                'ward.id AS id',
                'ward.code AS code',
                'ward.name AS name',
                'ward.prefix AS prefix',
                'province.id AS provinceId',
                'province.name AS provinceName',
            ])
            .getRawMany();
    }

    async findByProvince(provinceId: number) {
        return this.wardRepository.find({
            where: { provinceId },
            order: { name: 'ASC' },
        });
    }

}