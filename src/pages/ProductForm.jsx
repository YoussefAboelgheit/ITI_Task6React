import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    addProduct,
    editProduct,
    fetchProductById,
    selectProductById,
    selectProductStatus,
} from "../Redux/productsSlice.js";
import styles from "./ProductForm.module.css";

export default function ProductForm() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const product = useSelector((state) => selectProductById(state, id));
    const productStatus = useSelector(selectProductStatus);

    const [name, setName] = useState();
    const [price, setPrice] = useState();
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && !product && productStatus === "idle") {
            dispatch(fetchProductById(id));
        }
    }, [dispatch, id, isEdit, product, productStatus]);

    const currentName = name ?? (isEdit ? product?.name ?? "" : "");
    const currentPrice = price ?? (isEdit ? product?.price ?? "" : "");

    const isLoadingProduct = isEdit && !product && productStatus === "loading";
    const isProductError = isEdit && !product && productStatus === "failed";

    const handleSubmit = async (event) => {
        event.preventDefault();

        const finalName = currentName.trim();
        const finalPrice = currentPrice;

        if (!finalName || finalPrice === "" || finalPrice === null) {
            setError("Please fill in both Product Name and Price.");
            return;
        }
        if (isNaN(Number(finalPrice)) || Number(finalPrice) < 0) {
            setError("Price must be a valid positive number.");
            return;
        }

        setError("");
        setLoading(true);
        try {
            if (isEdit) {
                await dispatch(editProduct({ id, product: { name: finalName, price: Number(finalPrice) } })).unwrap();
            } else {
                await dispatch(addProduct({ name: finalName, price: Number(finalPrice) })).unwrap();
            }
            navigate("/");
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (isLoadingProduct) {
        return <div className={styles.loading}>Loading product data...</div>;
    }

    if (isProductError) {
        return <div className={styles.loading}>Failed to load product.</div>;
    }

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.headerRow}>
                    <button className={styles.backBtn} onClick={() => navigate("/")}>
                        ← Back
                    </button>
                </div>
                <h1 className={styles.title}>{isEdit ? "Edit Product" : "Add New Product"}</h1>

                <form className={styles.form} onSubmit={handleSubmit}>
                    <div className={styles.field}>
                        <label className={styles.label}>Product Name</label>
                        <input
                            className={styles.input}
                            type="text"
                            placeholder="Enter product name"
                            value={currentName}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Price</label>
                        <input
                            className={styles.input}
                            type="number"
                            min="0"
                            placeholder="Enter price"
                            value={currentPrice}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>

                    {error && <p className={styles.error}>{error}</p>}

                    <button
                        className={styles.submitBtn}
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : isEdit ? "Update Product" : "Add Product"}
                    </button>
                </form>
            </div>
        </div>
    );
}