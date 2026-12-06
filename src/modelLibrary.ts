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
