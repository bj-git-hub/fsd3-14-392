
import { useEffect, useMemo, useState } from "react";

const CART_KEY = "editorial-cart";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLoaded, setCartLoaded] = useState(false);

  const [retry, setRetry] = useState(0);

  // Fetch products
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://dummyjson.com/products?limit=100",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch products.");
        }

        const data = await response.json();
        setProducts(data.products || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [retry]);

  // Restore cart
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]"
      );

      if (Array.isArray(saved)) {
        setCart(
          saved.filter(
            (item) =>
              item &&
              Number.isInteger(item.id) &&
              Number.isInteger(item.quantity) &&
              item.quantity > 0 &&
              Number.isFinite(item.price)
          )
        );
      }
    } catch {
      setCart([]);
    }

    setCartLoaded(true);
  }, []);

  // Save cart
  useEffect(() => {
    if (!cartLoaded) return;

    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      console.error("Unable to save cart.");
    }
  }, [cart, cartLoaded]);

  // Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") setCartOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Categories
  const categories = useMemo(() => {
    return [...new Set(products.map((item) => item.category))]
      .filter(Boolean)
      .sort();
  }, [products]);

  // Search, category and sorting
  const filteredProducts = useMemo(() => {
    let result = products.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.brand || "").toLowerCase().includes(query);

      const matchesCategory =
        category === "all" || item.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, search, category, sort]);

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // Add product
  const addToCart = (product) => {
    if (product.stock <= 0) return;

    setCart((current) => {
      const existing = current.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + 1,
                  product.stock
                ),
              }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  };

  // Update quantity
  const updateQuantity = (id, amount) => {
    setCart((current) =>
      current.flatMap((item) => {
        if (item.id !== id) return [item];

        const quantity = item.quantity + amount;

        if (quantity <= 0) return [];

        return [
          {
            ...item,
            quantity: Math.min(quantity, item.stock),
          },
        ];
      })
    );
  };

  // Remove product
  const removeFromCart = (id) => {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">

      {/* NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          <a href="#" className="text-2xl font-bold tracking-tight">
            store<span className="text-indigo-600">.</span>
          </a>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium transition hover:bg-gray-50"
          >
            <span>Cart</span>
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-xs text-white">
              {cartCount}
            </span>
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">

        {/* PAGE HEADER */}
        <section className="mb-10">
          <p className="mb-2 text-sm font-medium text-indigo-600">
            Shop / Products
          </p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            All Products
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {loading
              ? "Loading products..."
              : `${filteredProducts.length} products available`}
          </p>
        </section>

        {/* FILTERS */}
        <section className="mb-8 flex flex-col gap-3 sm:flex-row">

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:max-w-sm"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="default">Default sorting</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

        </section>

        {/* LOADING */}
        {loading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="h-64 rounded-xl bg-gray-200" />
                <div className="mt-4 h-4 w-3/4 rounded bg-gray-200" />
                <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-4 rounded-lg bg-gray-900 px-5 py-2.5 text-sm text-white hover:bg-gray-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* PRODUCTS */}
        {!loading && !error && (
          <>
            {filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white py-20 text-center">
                <h2 className="text-lg font-semibold">
                  No products found
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                  }}
                  className="mt-4 text-sm font-medium text-indigo-600 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {filteredProducts.map((item) => {
                  const cartItem = cart.find(
                    (product) => product.id === item.id
                  );

                  const quantity = cartItem?.quantity || 0;
                  const outOfStock = item.stock <= 0;
                  const limitReached = quantity >= item.stock;

                  return (
                    <article
                      key={item.id}
                      className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg"
                    >

                      {/* IMAGE */}
                      <div className="relative flex h-64 items-center justify-center bg-gray-50 p-6">

                        <span className="absolute left-3 top-3 rounded-md bg-white px-3 py-1.5 text-xs font-medium capitalize text-gray-600">
                          {item.category}
                        </span>

                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        />

                      </div>

                      {/* PRODUCT INFO */}
                      <div className="p-4">

                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-gray-500">
                            {item.brand || item.category}
                          </span>

                          <span className="shrink-0 text-xs font-medium text-gray-600">
                            ★ {item.rating}
                          </span>
                        </div>

                        <h2
                          title={item.title}
                          className="truncate text-base font-semibold"
                        >
                          {item.title}
                        </h2>

                        <div className="mt-5 flex items-center justify-between gap-2">

                          <p className="text-lg font-bold">
                            {formatPrice(item.price)}
                          </p>

                          <button
                            type="button"
                            disabled={outOfStock || limitReached}
                            onClick={() => addToCart(item)}
                            className="rounded-lg bg-gray-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                          >
                            {outOfStock
                              ? "Out of stock"
                              : limitReached
                                ? `In cart (${quantity})`
                                : quantity > 0
                                  ? `Add more (${quantity})`
                                  : "Add to cart"}
                          </button>

                        </div>

                      </div>
                    </article>
                  );
                })}

              </div>
            )}
          </>
        )}

      </main>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50">

          {/* BACKDROP */}
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="absolute inset-0 h-full w-full bg-black/40"
          />

          {/* DRAWER */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-heading"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >

            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
              <div>
                <h2
                  id="cart-heading"
                  className="text-xl font-bold"
                >
                  Shopping Cart
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {cartCount} items
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="rounded-lg border border-gray-200 px-3 py-2 text-lg hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {/* ITEMS */}
            <div className="flex-1 overflow-y-auto px-6 py-5">

              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <h3 className="text-lg font-semibold">
                    Your cart is empty
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Products you add will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
                  >
                    Continue shopping
                  </button>
                </div>
              ) : (
                <div className="space-y-5">

                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 border-b border-gray-100 pb-5"
                    >

                      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-gray-50 p-2">
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 flex-1">

                        <h3 className="truncate text-sm font-semibold">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-sm font-bold">
                          {formatPrice(item.price)}
                        </p>

                        <div className="mt-3 flex items-center justify-between">

                          {/* QUANTITY */}
                          <div className="flex items-center rounded-lg border border-gray-200">

                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label={`Decrease ${item.title} quantity`}
                              className="px-3 py-1.5 hover:bg-gray-100"
                            >
                              −
                            </button>

                            <span className="min-w-8 text-center text-sm">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              disabled={item.quantity >= item.stock}
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label={`Increase ${item.title} quantity`}
                              className="px-3 py-1.5 hover:bg-gray-100 disabled:text-gray-300"
                            >
                              +
                            </button>

                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="text-xs font-medium text-red-600 hover:underline"
                          >
                            Remove
                          </button>

                        </div>
                      </div>
                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* FOOTER */}
            {cart.length > 0 && (
              <div className="border-t border-gray-200 px-6 py-5">

                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="mt-4 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <p className="mt-4 text-xs text-gray-400">
                  Shipping and taxes calculated at checkout.
                </p>

                <p className="mt-3 rounded-lg bg-gray-50 px-3 py-3 text-xs text-gray-600">
                  Checkout is not connected. No order or payment will be created.
                </p>

              </div>
            )}

          </aside>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-16 border-t border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-6 text-xs text-gray-500 sm:flex-row">
          <span className="font-semibold text-gray-900">store.</span>
          <span>Product catalogue</span>
        </div>
      </footer>

    </div>
  );
};

export default Products;
