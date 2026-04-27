import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
    fetchProducts,
    removeProduct,
    selectAllProducts,
    selectProductsError,
    selectProductsStatus,
} from "../Redux/productsSlice.js";
import styles from "./ProductList.module.css";

export default function ProductList() {
    const dispatch = useDispatch();
    const products = useSelector(selectAllProducts);
    const status = useSelector(selectProductsStatus);
    const error = useSelector(selectProductsError);
    const [search, setSearch] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (status === "idle") {
            void dispatch(fetchProducts());
        }
    }, [dispatch, status]);

    const filtered = products.filter((p) => {
        const q = search.toLowerCase().trim();
        if (!q) return true;
        return (
            p.id.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            String(p.price).includes(q)
        );
    });

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;
        setDeletingId(id);
        try {
            await dispatch(removeProduct(id)).unwrap();
        } catch {
            alert("Failed to delete product");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.title}>Our Products</h1>

                <div className={styles.toolbar}>
                    <div className={styles.searchWrap}>
                        <span className={styles.searchIcon}>🔍</span>
                        <input
                            className={styles.search}
                            type="text"
                            placeholder="Search Product..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <button className={styles.addBtn} onClick={() => navigate("/add")}>
                        + Add New Product
                    </button>
                </div>

                {status === "loading" ? (
                    <div className={styles.loading}>Loading products...</div>
                ) : error ? (
                    <div className={styles.loading}>Failed to load products. Please start the backend server at http://localhost:3001</div>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Id</th>
                                    <th>Product Name</th>
                                    <th>Price</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className={styles.empty}>
                                            No products found
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((product) => (
                                        <tr key={product.id} className={styles.row}>
                                            <td className={styles.idCell}>{product.id}</td>
                                            <td>{product.name}</td>
                                            <td className={styles.priceCell}>{product.price} $</td>
                                            <td>
                                                <div className={styles.actions}>
                                                    {/* Edit */}
                                                    <button
                                                        className={`${styles.actionBtn} ${styles.editBtn}`}
                                                        title="Edit"
                                                        onClick={() => navigate(`/edit/${product.id}`)}
                                                    >
                                                        ✏️
                                                    </button>
                                                    {/* Details */}
                                                    <button
                                                        className={`${styles.actionBtn} ${styles.viewBtn}`}
                                                        title="Details"
                                                        onClick={() => navigate(`/details/${product.id}`)}
                                                    >
                                                        👁️
                                                    </button>
                                                    {/* Delete */}
                                                    <button
                                                        className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                                        title="Delete"
                                                        disabled={deletingId === product.id}
                                                        onClick={() => handleDelete(product.id)}
                                                    >
                                                        {deletingId === product.id ? "..." : "✕"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}