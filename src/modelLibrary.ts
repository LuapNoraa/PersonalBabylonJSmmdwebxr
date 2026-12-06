export interface IModelCatalogEntry {
    id: string;
    name: string;
    folder: string;
    file: string;
    format: "BPMX" | "PMX" | "PMD";
    thumbnail: string | null;
}

export interface IModelCatalog {
    version: number;
    count: number;
    models: IModelCatalogEntry[];
}

export async function fetchModelCatalog(): Promise<IModelCatalog> {
    const response = await fetch("/api/models", {
        headers: {
            accept: "application/json"
        },
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error(
            `Model catalogue request failed: ${response.status} ${response.statusText}`
        );
    }

    const catalog = await response.json() as IModelCatalog;
    if (
        catalog.version !== 1 ||
        !Array.isArray(catalog.models) ||
        catalog.count !== catalog.models.length
    ) {
        throw new Error("The model catalogue response has an unsupported format.");
    }

    return catalog;
}

export interface IMediaCatalogEntry {
    id: string;
    name: string;
    file: string;
    format: string;
}

export interface IMediaFolderEntry {
    folder: string;
    motions: IMediaCatalogEntry[];
    audio: IMediaCatalogEntry[];
}

export interface IMediaCatalog {
    version: number;
    folders: IMediaFolderEntry[];
}

export async function fetchMediaCatalog(): Promise<IMediaCatalog> {
    const response = await fetch("/api/media", {
        headers: {
            accept: "application/json"
        },
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error(
            `Media catalogue request failed: ${response.status} ${response.statusText}`
        );
    }

    const catalog = await response.json() as IMediaCatalog;
    if (catalog.version !== 1 || !Array.isArray(catalog.folders)) {
        throw new Error("The media catalogue response has an unsupported format.");
    }

    return catalog;
}
