export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 50;

export interface PaginationOptions {
    page: number;
    limit: number;
    offset: number;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

function parsePositiveInteger(value: string | undefined, defaultValue: number): number {
    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
        return defaultValue;
    }

    const parsedValue = Number(value);
    if (!Number.isSafeInteger(parsedValue)) {
        return defaultValue;
    }

    return parsedValue;
}

export function parsePaginationParams(
    pageValue: string | undefined,
    limitValue: string | undefined,
): PaginationOptions {
    let page = parsePositiveInteger(pageValue, DEFAULT_PAGE);
    const requestedLimit = parsePositiveInteger(limitValue, DEFAULT_LIMIT);
    const limit = Math.min(requestedLimit, MAX_LIMIT);
    let offset = (page - 1) * limit;

    if (!Number.isSafeInteger(offset)) {
        page = DEFAULT_PAGE;
        offset = 0;
    }

    return { page, limit, offset };
}

export function createPaginationMeta(
    page: number,
    limit: number,
    totalItems: number,
): PaginationMeta {
    let totalPages = 0;
    if (totalItems > 0) {
        totalPages = Math.ceil(totalItems / limit);
    }

    return {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: totalItems > 0 && page < totalPages,
        hasPrevPage: totalItems > 0 && page > 1,
    };
}
