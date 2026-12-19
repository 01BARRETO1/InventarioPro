// Tipo de datos que devolveremos al frontend
export type ProductoEncontrado = {
    nombre?: string;
    marca?: string;
    categoria?: string;
    imagenUrl?: string;
    codigoBarras: string;
    fuente?: string;
};


// Buscar información usando el código de barras
export const buscarProducto = async (codigoBarras: string) => {

    const producto: ProductoEncontrado = {
        codigoBarras
    };

    // PRIMERA BÚSQUEDA: Open Food Facts
    try {

        const response = await fetch(
            `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(codigoBarras)}.json?fields=product_name,brands,categories,image_front_url,image_url`,
            {
                headers: {
                    "User-Agent": "InventarioPro/1.0 (proyecto educativo)"
                }
            }
        );

        if (response.ok) {

            const data: any = await response.json();

            if (data.status === 1 && data.product) {

                producto.nombre = data.product.product_name;
                producto.marca = data.product.brands;
                producto.categoria = data.product.categories;
                producto.imagenUrl =
                    data.product.image_front_url ||
                    data.product.image_url;

                producto.fuente = "Open Food Facts";
            }
        }

    } catch (error) {
        console.log("Error consultando Open Food Facts:", error);
    }


    // SEGUNDA BÚSQUEDA: UPCitemdb
    // Solo consultamos esta API cuando faltan datos.
    if (!producto.nombre || !producto.marca ||
        !producto.categoria || !producto.imagenUrl) {

        try {

            const response = await fetch(
                `https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(codigoBarras)}`
            );

            if (response.ok) {

                const data: any = await response.json();
                const item = data.items?.[0];

                if (item) {

                    // Completar únicamente los campos vacíos
                    producto.nombre ||= item.title;
                    producto.marca ||= item.brand;
                    producto.categoria ||= item.category;
                    producto.imagenUrl ||= item.images?.[0];

                    producto.fuente = producto.fuente
                        ? "Open Food Facts y UPCitemdb"
                        : "UPCitemdb";
                }
            }

        } catch (error) {
            console.log("Error consultando UPCitemdb:", error);
        }
    }

    return producto;
};