import React, { useContext, useEffect, useState } from "react";
import Search from "../components/Search";
import { ShopContext } from "../context/ShopContext";
import Item from "../components/Item";

const Collection = () => {
  const { products, search, addToCart, cartItems, currency } = useContext(ShopContext);
  const [category, setCategory] = useState([]);
  const [sortType, setSortType] = useState("relevant");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedProducts, setSelectedProducts] = useState({});
  const [added, setAdded] = useState(false);
  
  // قائمة التصنيفات الجديدة مع أيقونات
  const categories = [
    { value: "المعجنات", label: "المعجنات", icon: "🥐", color: "from-blue-500 to-blue-600" },
    { value: "الخبز", label: "الخبز", icon: "🍞", color: "from-amber-500 to-amber-600" },
    { value: "السالي", label: "السالي", icon: "🥖", color: "from-green-500 to-green-600" },
    { value: "البلدي", label: "البلدي", icon: "🥨", color: "from-orange-500 to-orange-600" },
    { value: "الكيك", label: "الكيك", icon: "🎂", color: "from-pink-500 to-pink-600" },
    { value: "ليترونش", label: "ليترونش", icon: "🍰", color: "from-purple-500 to-purple-600" }
  ];

  // دالة التبديل بين التصنيفات
  const toggleFilter = (catValue) => {
    setCategory(prev =>
      prev.includes(catValue)
        ? prev.filter(item => item !== catValue)
        : [...prev, catValue]
    );
  };

  // الحلويات التقليدية المغربية
  const [traditionalSweets, setTraditionalSweets] = useState([
    { id: 1, name: "حلوة السابلية", basePrice: 90 },
    { id: 2, name: "حلوة اللوز", basePrice: 150 },
    { id: 3, name: "الكعبة", basePrice: 170 },
    { id: 4, name: "فقاص برستيج", basePrice: 170 }
  ]);
  
  const [selectedTraditionalSweets, setSelectedTraditionalSweets] = useState({});

  useEffect(() => {
    const storedSelected = localStorage.getItem("selectedProducts");
    if (storedSelected) {
      setSelectedProducts(JSON.parse(storedSelected));
    }
    
    const storedTraditional = localStorage.getItem("selectedTraditionalSweets");
    if (storedTraditional) {
      setSelectedTraditionalSweets(JSON.parse(storedTraditional));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("selectedProducts", JSON.stringify(selectedProducts));
    localStorage.setItem("selectedTraditionalSweets", JSON.stringify(selectedTraditionalSweets));
  }, [selectedProducts, selectedTraditionalSweets]);

  const calculateSweetPrice = (basePrice, weightInput) => {
    if (!weightInput) return 0;
    const weightValue = parseFloat(weightInput.replace(/[^\d.]/g, ''));
    if (isNaN(weightValue) || weightValue <= 0) return 0;
    return (weightValue / 1000) * basePrice;
  };

  const updateTraditionalSweetSelection = (sweetId, weightInput, quantity) => {
    setSelectedTraditionalSweets(prev => ({
      ...prev,
      [sweetId]: { 
        selectedWeight: weightInput, 
        quantity: parseInt(quantity) || 1 
      }
    }));
  };

  const applyFilter = () => {
    let filtered = [...products];

    if (search) {
      filtered = filtered.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category.length) {
      filtered = filtered.filter((product) =>
        category.includes(product.category)
      );
    }

    return filtered;
  };

  const applySorting = (productList) => {
    const sortedList = [...productList];
    switch (sortType) {
      case "low":
        return sortedList.sort((a, b) => a.price - b.price);
      case "high":
        return sortedList.sort((a, b) => b.price - a.price);
      default:
        return sortedList;
    }
  };

  useEffect(() => {
    const filtered = applyFilter();
    const sorted = applySorting(filtered);
    setFilteredProducts(sorted);
    setCurrentPage(1);
  }, [category, sortType, products, search]);

  const getPaginatedProducts = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handleAddAllToCart = () => {
    Object.entries(selectedProducts).forEach(([productId, qty]) => {
      if (!cartItems[productId]) {
        addToCart(productId, qty);
      }
    });
    
    Object.entries(selectedTraditionalSweets).forEach(([sweetId, details]) => {
      const sweet = traditionalSweets.find(s => s.id.toString() === sweetId);
      if (sweet && !cartItems[`traditional_${sweetId}`]) {
        const price = calculateSweetPrice(sweet.basePrice, details.selectedWeight || "0");
        addToCart(`traditional_${sweetId}`, details.quantity, {
          name: `${sweet.name} (${details.selectedWeight} جرام)`,
          price: price,
          weight: details.selectedWeight
        });
      }
    });
    
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const getTotalAmount = () => {
    const regularProductsTotal = Object.entries(selectedProducts).reduce((total, [productId, qty]) => {
      const product = products.find(p => p._id === productId);
      return product ? total + product.price * qty : total;
    }, 0);
    
    const traditionalSweetsTotal = Object.entries(selectedTraditionalSweets).reduce((total, [sweetId, details]) => {
      const sweet = traditionalSweets.find(s => s.id.toString() === sweetId);
      if (sweet && details.selectedWeight) {
        const price = calculateSweetPrice(sweet.basePrice, details.selectedWeight);
        return total + (price * details.quantity);
      }
      return total;
    }, 0);
    
    return regularProductsTotal + traditionalSweetsTotal;
  };

  const totalAmount = getTotalAmount();
  const hasSelectedItems = Object.keys(selectedProducts).length > 0 || 
    Object.keys(selectedTraditionalSweets).length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            منتجاتنا
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            اكتشف تشكيلتنا الواسعة من المنتجات الطازجة والشهية
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* FILTERS SIDEBAR */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Search */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <Search />
            </div>

            {/* Categories Grid */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h5 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <span>📂</span>
                التصنيفات
              </h5>
              <div className="grid grid-cols-2 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => toggleFilter(cat.value)}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 ${
                      category.includes(cat.value)
                        ? `border-blue-500 bg-gradient-to-r ${cat.color} text-white shadow-lg`
                        : 'border-gray-200 bg-white hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div className="text-center">
                      <span className="text-2xl block mb-2">{cat.icon}</span>
                      <span className="font-medium text-sm">{cat.label}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Selected Categories */}
              {category.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800 mb-2">التصنيفات المحددة:</p>
                  <div className="flex flex-wrap gap-2">
                    {category.map((cat) => {
                      const catInfo = categories.find(c => c.value === cat);
                      return (
                        <span 
                          key={cat}
                          className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1"
                        >
                          {catInfo?.icon} {catInfo?.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sorting */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h5 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span>🔃</span>
                الترتيب حسب
              </h5>
              <select
                onChange={(e) => setSortType(e.target.value)}
                value={sortType}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all duration-300 text-lg"
              >
                <option value="relevant">الافتراضي</option>
                <option value="low">السعر: من الأقل إلى الأعلى</option>
                <option value="high">السعر: من الأعلى إلى الأقل</option>
              </select>
            </div>

            {/* Results Info */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl shadow-lg p-6 text-white">
              <h6 className="font-semibold mb-2">نتائج البحث</h6>
              <p className="text-2xl font-bold">{filteredProducts.length}</p>
              <p className="text-blue-100">منتج متاح</p>
            </div>
          </aside>

          {/* PRODUCTS SECTION */}
          <section className="lg:col-span-3">
            {/* Traditional Sweets Section */}
            <div className="mb-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-white/40">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center flex items-center justify-center gap-2">
                <span>🌙</span>
                الحلويات المغربية التقليدية
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {traditionalSweets.map((sweet) => {
                  const selectedSweet = selectedTraditionalSweets[sweet.id] || {
                    selectedWeight: "",
                    quantity: 1
                  };
                  
                  const price = calculateSweetPrice(sweet.basePrice, selectedSweet.selectedWeight || "0");
                  const totalPrice = price * selectedSweet.quantity;
                  
                  return (
                    <div key={sweet.id} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-200">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        {sweet.name}
                      </h3>
                      <p className="text-gray-600 mb-3 text-sm">
                        السعر الأساسي: {sweet.basePrice} {currency} للكيلوغرام
                      </p>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            الوزن (جرام):
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="مثال: 500 لنصف كيلو"
                            value={selectedSweet.selectedWeight}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9.]/g, '');
                              updateTraditionalSweetSelection(
                                sweet.id,
                                value,
                                selectedSweet.quantity
                              );
                            }}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            الكمية:
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={selectedSweet.quantity}
                            onChange={(e) =>
                              updateTraditionalSweetSelection(
                                sweet.id,
                                selectedSweet.selectedWeight,
                                e.target.value
                              )
                            }
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-4 pt-3 border-t border-amber-200">
                        <span className="font-bold text-lg text-orange-600">
                          {totalPrice.toFixed(2)} {currency}
                        </span>
                        <button
                          onClick={() => {
                            updateTraditionalSweetSelection(
                              sweet.id,
                              selectedSweet.selectedWeight,
                              selectedSweet.quantity
                            );
                          }}
                          className="bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                        >
                          تأكيد
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {getPaginatedProducts().length > 0 ? (
                getPaginatedProducts().map((product) => (
                  <Item
                    key={product._id}
                    product={product}
                    selectedProducts={selectedProducts}
                    setSelectedProducts={setSelectedProducts}
                    currency={currency}
                  />
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">📦</div>
                  <p className="text-gray-500 text-lg">لا توجد منتجات تطابق الفلاتر المحددة.</p>
                </div>
              )}
            </div>

            {/* Add to Cart Button - يظهر فقط عند اختيار منتجات */}
            {hasSelectedItems && (
              <div className="mt-8 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-center sticky bottom-4 z-10">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-white">
                    <p className="text-lg font-semibold">المجموع الكلي</p>
                    <p className="text-2xl font-bold">{totalAmount.toFixed(2)} {currency}</p>
                  </div>
                  <button
                    onClick={handleAddAllToCart}
                    disabled={added}
                    className={`px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-300 transform hover:scale-105 min-w-[200px] ${
                      added
                        ? "bg-white text-green-600 cursor-not-allowed"
                        : "bg-white text-green-600 hover:bg-green-50 hover:shadow-xl"
                    }`}
                  >
                    {added ? "✅ تمت الإضافة" : "🛒 أضف إلى السلة"}
                  </button>
                </div>
              </div>
            )}

            {/* Pagination - يظهر فقط إذا كان هناك أكثر من صفحة */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 p-4 bg-white/80 rounded-2xl shadow-lg">
                {/* معلومات الصفحة */}
                <div className="text-sm text-gray-600">
                  عرض <span className="font-bold text-blue-600">{getPaginatedProducts().length}</span> من أصل{" "}
                  <span className="font-bold text-gray-700">{filteredProducts.length}</span> منتج
                </div>

                {/* أزرار التصفح */}
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(1)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    }`}
                    title="الصفحة الأولى"
                  >
                    ⏮️
                  </button>

                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    }`}
                  >
                    السابق
                  </button>

                  {/* أرقام الصفحات */}
                  <div className="flex items-center gap-1 mx-2">
                    {Array.from({ length: totalPages }, (_, index) => {
                      const pageNumber = index + 1;
                      // إظهار فقط الصفحات القريبة من الحالية
                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNumber}
                            onClick={() => setCurrentPage(pageNumber)}
                            className={`w-10 h-10 text-sm rounded-lg transition-all ${
                              currentPage === pageNumber
                                ? "bg-blue-600 text-white font-bold shadow-lg"
                                : "bg-white text-gray-700 hover:bg-gray-100 border"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === totalPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    }`}
                  >
                    التالي
                  </button>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(totalPages)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      currentPage === totalPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    }`}
                    title="الصفحة الأخيرة"
                  >
                    ⏭️
                  </button>
                </div>

                {/* معلومات الصفحة الحالية */}
                <div className="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  الصفحة <span className="font-bold text-blue-600">{currentPage}</span> من{" "}
                  <span className="font-bold text-gray-700">{totalPages}</span>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Collection;