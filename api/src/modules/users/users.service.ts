import { Injectable } from "@nestjs/common";
import { BaseService } from "../common/base.service.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity } from "./entities/user.entity.js";


@Injectable()
export class UsersService extends BaseService<UserEntity> {
    constructor(
        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>
    ) {
        super(userRepository)
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        return this.userRepository
            .createQueryBuilder('user')
            .where('user.email = :email', {email})
            .getOne();

    }

}