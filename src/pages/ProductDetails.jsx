import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchProductById,
    selectProductById,
    selectProductStatus,
} from "../Redux/productsSlice.js";
import styles from "./ProductDetails.module.css";

export default function ProductDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const product = useSelector((state) => selectProductById(state, id));
    const productStatus = useSelector(selectProductStatus);

    useEffect(() => {
        if (id && !product && productStatus === "idle") {
            dispatch(fetchProductById(id));
        }
    }, [dispatch, id, product, productStatus]);

    if (productStatus === "loading" && !product) {
        return <div className={styles.loading}>Loading...</div>;
    }

    if (!product && productStatus === "succeeded") {
        return <div className={styles.loading}>Product not found</div>;
    }

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.headerRow}>
                    <button className={styles.backBtn} onClick={() => navigate("/")}>
                        ← Back to Products
                    </button>
                    <div className={styles.centerBadge}>
                        <div className={styles.badge}>Product Details</div>
                    </div>
                </div>

                <h1 className={styles.productName}>{product.name}</h1>

                <div className={styles.infoGrid}>
                    <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Product ID</span>
                        <span className={styles.infoValue} style={{ color: "var(--primary)" }}>
                            {product.id}
                        </span>
                    </div>
                    <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Name</span>
                        <span className={styles.infoValue}>{product.name}</span>
                    </div>
                    <div className={styles.infoItem}>
                        <span className={styles.infoLabel}>Price</span>
                        <span className={styles.infoValue} style={{ fontWeight: 800, fontSize: "1.4rem" }}>
                            ${product.price}
                        </span>
                    </div>
                </div>

                <button
                    className={styles.editBtn}
                    onClick={() => navigate(`/edit/${product.id}`)}
                >
                    ✏️ Edit This Product
                </button>
            </div>
        </div>
    );
}