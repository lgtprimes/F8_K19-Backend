
import { NotFoundException } from "@nestjs/common";

import {
    DeepPartial,
    QueryDeepPartialEntity,
    Repository,
    SelectQueryBuilder,
} from "typeorm";

import { BaseEntity } from "./base.entity.js";

export abstract class BaseService<Entity extends BaseEntity> {
    protected readonly alias = "entity";

    constructor(
        protected readonly repository: Repository<Entity>,
    ) {}

    protected createQueryBuilder(): SelectQueryBuilder<Entity> {
        return this.repository.createQueryBuilder(this.alias);
    }

    async create(data: DeepPartial<Entity>): Promise<Entity> {
        const result = await this.repository
            .createQueryBuilder()
            .insert()
            .into(this.repository.target)
            .values(data as QueryDeepPartialEntity<Entity>)
            .execute();

        const id =
            result.identifiers[0]?.id ??
            result.generatedMaps[0]?.id ??
            result.raw?.insertId;

        if (id == null) {
            throw new Error("Cannot retrieve created entity ID");
        }

        return this.getOne(Number(id));
    }

    async getList(): Promise<Entity[]> {
        return this.createQueryBuilder().getMany();
    }

    async getOne(id: number): Promise<Entity> {
        const entity = await this.createQueryBuilder()
            .where(`${this.alias}.id = :id`, { id })
            .getOne();

        if (!entity) {
            throw new NotFoundException(
                `Entity with ID ${id} not found`,
            );
        }

        return entity;
    }

    async update(
        id: number,
        data: DeepPartial<Entity>,
    ): Promise<Entity> {
        if (Object.keys(data).length > 0) {
            await this.repository
                .createQueryBuilder()
                .update(this.repository.target)
                .set(data as QueryDeepPartialEntity<Entity>)
                .where("id = :id", { id })
                .execute();
        }

        return this.getOne(id);
    }

    async remove(id: number): Promise<void> {
        const result = await this.repository
            .createQueryBuilder()
            .softDelete()
            .where("id = :id", { id })
            .execute();

        if (result.affected === 0) {
            throw new NotFoundException(
                `Entity with ID ${id} not found`,
            );
        }
    }
}
