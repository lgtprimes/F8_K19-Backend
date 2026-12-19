
import { NotFoundException } from "@nestjs/common";

import {
    DeepPartial,
    ObjectLiteral,
    Repository,
    SelectQueryBuilder,
} from "typeorm";

import { BaseEntity } from "./base.entity.js";

interface QueryOptions<Entity> {
    fields?: (keyof Entity)[];
    condition?: string;
    parameters?: ObjectLiteral;
}

export abstract class BaseService<Entity extends BaseEntity> {
    protected readonly alias = "entity";

    constructor(
        protected readonly repository: Repository<Entity>,
    ) {}

    // CREATE QUERY BUILDER
    protected createQueryBuilder(): SelectQueryBuilder<Entity> {
        return this.repository.createQueryBuilder(this.alias);
    }

    // HANDLE SELECT
    protected handleSelect(
        fields?: (keyof Entity)[],
    ): SelectQueryBuilder<Entity> {
        const query = this.createQueryBuilder();

        if (fields?.length) {
            query.select(
                fields.map(
                    (field) => `${this.alias}.${String(field)}`,
                ),
            );
        }

        return query;
    }

    // HANDLE FIND
    protected handleFind(
        query: SelectQueryBuilder<Entity>,
        condition?: string,
        parameters?: ObjectLiteral,
    ): SelectQueryBuilder<Entity> {
        if (condition) {
            query.andWhere(condition, parameters);
        }

        return query;
    }

    // CREATE
    async create(data: DeepPartial<Entity>): Promise<Entity> {
        const result = await this.repository
            .createQueryBuilder()
            .insert()
            .into(this.repository.target)
            .values(data as any)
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

    // GET LIST
    async getList(
        options: QueryOptions<Entity> = {},
    ): Promise<Entity[]> {
        let query = this.handleSelect(options.fields);

        query = this.handleFind(
            query,
            options.condition,
            options.parameters,
        );

        return query.getMany();
    }

    // GET ONE
    async getOne(id: number): Promise<Entity> {
        let query = this.handleSelect();

        query = this.handleFind(
            query,
            `${this.alias}.id = :id`,
            { id },
        );

        const entity = await query.getOne();

        if (!entity) {
            throw new NotFoundException(
                `Entity with ID ${id} not found`,
            );
        }

        return entity;
    }

    // UPDATE
    async update(
        id: number,
        data: DeepPartial<Entity>,
    ): Promise<Entity> {
        if (Object.keys(data).length > 0) {
            await this.repository
                .createQueryBuilder()
                .update(this.repository.target)
                .set(data as any)
                .where("id = :id", { id })
                .execute();
        }

        return this.getOne(id);
    }

    // REMOVE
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
