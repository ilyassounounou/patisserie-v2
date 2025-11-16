import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { backend_url } from "../App";
import { toast } from "react-toastify";

const Add = ({ token }) => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("10");
  const [category, setCategory] = useState("المعجنات");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // معاينة الصورة + تنظيف URL
  useEffect(() => {
    if (!image) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error("حجم الصورة أكبر من 5MB");
      return;
    }
    
    // التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
      toast.error("الملف المختار ليس صورة");
      return;
    }
    
    setImage(file);
  };

  const removeImage = () => {
    setImage(null);
    const fileInput = document.getElementById('image');
    if (fileInput) fileInput.value = '';
  };

  const onSubmitHandler = useCallback(
    async (e) => {
      e.preventDefault();
      
      if (!name.trim()) {
        toast.error("يرجى إدخال اسم المنتج");
        return;
      }
      
      if (parseFloat(price) <= 0) {
        toast.error("يرجى إدخال سعر صحيح");
        return;
      }

      setIsSubmitting(true);

      try {
        const formData = new FormData();
        formData.append("name", name.trim());
        formData.append("price", parseFloat(price));
        formData.append("category", category);
        if (image) formData.append("image", image);

        const response = await axios.post(
          `${backend_url}/api/product/add`,
          formData,
          { 
            headers: { 
              token,
              'Content-Type': 'multipart/form-data'
            } 
          }
        );

        if (response.data?.success) {
          toast.success("✅ تم إضافة المنتج بنجاح");
          // إعادة تعيين النموذج
          setName("");
          setPrice("10");
          setCategory("المعجنات");
          setImage(null);
          // إعادة تعيين حقل الملف
          const fileInput = document.getElementById('image');
          if (fileInput) fileInput.value = '';
        } else {
          toast.error(response.data?.message || "حدث خطأ غير متوقع");
        }
      } catch (error) {
        console.error("Error adding product:", error);
        toast.error(
          error.response?.data?.message || "حدث خطأ أثناء إضافة المنتج"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [name, price, category, image, token]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl shadow-2xl mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            إضافة منتج جديد
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            أضف منتجاتك الجديدة إلى المتجر بسهولة وسرعة
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* قسم المعاينة */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/40 h-full">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">👁️ معاينة المنتج</h2>
              
              <div className="space-y-6">
                {/* معاينة الصورة */}
                <div className="flex justify-center">
                  <div className="w-48 h-48 rounded-2xl border-3 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50/50">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="معاينة المنتج"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center text-gray-400 p-4">
                        <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                        <p className="text-sm mt-2">لم يتم اختيار صورة</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* معلومات المنتج */}
                <div className="bg-gray-50/50 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700">الاسم:</span>
                    <span className="text-gray-600">{name || "---"}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="font-semibold text-gray-700">السعر:</span>
                    <span className="text-blue-600 font-bold">{price} درهم</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-700">التصنيف:</span>
                    <span className="text-gray-600">{category || "---"}</span>
                  </div>
                </div>

                {/* نصائح */}
                <div className="bg-blue-50/50 rounded-2xl p-4">
                  <h4 className="font-semibold text-blue-800 mb-2">💡 ملاحظة</h4>
                  <p className="text-sm text-blue-600">
                    ستظهر هنا معاينة حية للمنتج أثناء ملء البيانات
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* قسم النموذج */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/40">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">📝 معلومات المنتج</h3>
              
              <form onSubmit={onSubmitHandler} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* الاسم */}
                  <div className="md:col-span-2">
                    <label className="block text-lg font-semibold text-gray-800 mb-3">
                      🏷️ اسم المنتج
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="أدخل اسم المنتج (مثال: كرواسون شوكولاتة)"
                      className="w-full px-6 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all duration-300"
                    />
                  </div>

                  {/* السعر */}
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 mb-3">
                      💰 السعر (درهم)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                        className="w-full px-6 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all duration-300 pr-16"
                      />
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-lg">درهم</span>
                      </div>
                    </div>
                  </div>

                  {/* التصنيف */}
                  <div>
                    <label className="block text-lg font-semibold text-gray-800 mb-3">
                      📂 التصنيف
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-6 py-4 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-200 transition-all duration-300"
                    >
                      <option value="المعجنات">🥐 المعجنات</option>
                      <option value="الخبز">🍞 الخبز</option>
                      <option value="السالي">🥖 السالي</option>
                      <option value="البلدي">🥨 البلدي</option>
                      <option value="الكيك">🎂 الكيك</option>
                      <option value="ليترونش">🍰 ليترونش</option>
                    </select>
                  </div>

                  {/* رفع الصورة */}
                  <div className="md:col-span-2">
                    <label className="block text-lg font-semibold text-gray-800 mb-3">
                      📸 صورة المنتج
                    </label>
                    <label htmlFor="image" className="cursor-pointer block">
                      <div className="border-3 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-blue-400 transition-all duration-300 bg-gray-50/50">
                        {previewUrl ? (
                          <div className="relative">
                            <img
                              src={previewUrl}
                              alt="معاينة الصورة"
                              className="mx-auto max-h-48 rounded-xl shadow-lg"
                            />
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-2 -left-2 bg-red-500 text-white rounded-full p-2 shadow-lg hover:bg-red-600 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
                              </svg>
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                              <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                              </svg>
                            </div>
                            <div>
                              <p className="text-lg font-medium text-gray-700">انقر لرفع الصورة</p>
                              <p className="text-sm text-gray-500 mt-1">JPG, PNG - الحجم الأقصى 5MB</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <input
                        id="image"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                </div>

                {/* زر الإرسال */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-5 px-6 rounded-2xl text-white font-bold text-lg focus:outline-none focus:ring-4 transition-all duration-300 transform hover:scale-105 shadow-lg ${
                      isSubmitting
                        ? "bg-blue-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                        </svg>
                        جاري الإضافة...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        <svg className="ml-2 w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                        </svg>
                        إضافة المنتج
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add;