import { Inject, Injectable } from "@nestjs/common";
import type { StoreConfig } from "./stores.module.js";
import * as fs from 'fs';

@Injectable()
export class StoreService {
    private readonly filePath: string;

    constructor(
        @Inject('STORE_CONFIG') private readonly storeConfig: StoreConfig) 
    {
        if(!fs.existsSync(this.storeConfig.dirname)) {
            fs.mkdirSync(this.storeConfig.dirname, { recursive: true });
        }
        this.filePath = `${this.storeConfig.dirname}/${this.storeConfig.filename}`;
    }

    read<T>(): T[] {
        if(!fs.existsSync(this.filePath)) {
            return [];
        }
        try {
            const content = fs.readFileSync(this.filePath, 'utf-8');
            return content ? JSON.parse(content) : [];
        } catch (error) {
            return [];
        }
    }

    save<T>(data: T[]): void {
        fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    }

    // save(data: any): void {
    //     console.log(data);
    //     fs.appendFileSync(`${this.storeConfig.dirname}/${this.storeConfig.filename}`, JSON.stringify(data));
    // }
}