import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { FaPrint, FaShoppingCart, FaCheckCircle, FaClock, FaTimesCircle, FaTrash, FaArrowRight } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";

const Orders = () => {
  const { backendUrl, token, currency, addToCart, clearCart, cartItems } = useContext(ShopContext);
  const [orderData, setOrderData] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [sendingToCart, setSendingToCart] = useState(false);
  const [sentOrderId, setSentOrderId] = useState(null);
  const [printerStatus, setPrinterStatus] = useState("disconnected");
  const [processedOrders, setProcessedOrders] = useState(new Set());
  const location = useLocation();
  const navigate = useNavigate();

  // تحميل طلبات المستخدم
  const loadOrderData = async () => {
    try {
      if (!token) return;

      const response = await axios.post(
        `${backendUrl}/api/orders/userorders`,
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        setOrderData(response.data.orders.reverse());
      }
    } catch (error) {
      console.error("خطأ في التحميل:", error);
    }
  };

  // ✅ تحميل الطلبات من localStorage أيضاً
  const loadLocalStorageOrders = () => {
    try {
      const purchases = JSON.parse(localStorage.getItem("purchases")) || [];
      if (purchases.length > 0) {
        // دمج الطلبات من السيرفر والـ localStorage مع تجنب التكرار
        const serverOrderIds = new Set(orderData.map(order => order._id));
        const uniqueLocalOrders = purchases.filter(order => !serverOrderIds.has(order._id));
        
        if (uniqueLocalOrders.length > 0) {
          setOrderData(prev => [...uniqueLocalOrders, ...prev]);
        }
      }
    } catch (error) {
      console.error("خطأ في تحميل الطلبات من localStorage:", error);
    }
  };

  // التحقق من اتصال الطابعة
  const checkPrinterConnection = async () => {
    try {
      const response = await axios.get(`${backendUrl}/api/printer/status`, {
        headers: { token }
      });
      
      if (response.data.connected) {
        setPrinterStatus("connected");
      } else {
        setPrinterStatus("disconnected");
      }
    } catch (error) {
      console.error("خطأ في التحقق من اتصال الطابعة:", error);
      setPrinterStatus("error");
    }
  };

  const printToThermalPrinter = async (order) => {
    setIsPrinting(true);
    try {
      // إنشاء النص العربي للفاتورة
      const arabicText = `
مخبزنا اللذيذ
123 شارع المخبز
الهاتف: 0987383883
--------------------------------
التاريخ: ${new Date(order.createdAt).toLocaleDateString('ar-EG')}
الوقت: ${new Date(order.createdAt).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}
رقم الفاتورة: ${order._id?.slice(-6) || 'LOCAL'}
--------------------------------
الصنف                الكمية    السعر
--------------------------------
${order.items.map(item => `
${item.name.padEnd(20)} ${item.quantity.toString().padStart(2)}     ${item.price.toFixed(2)} درهم
`).join('')}
--------------------------------
المجموع:              ${order.amount.toFixed(2)} درهم
--------------------------------
شكراً لكم على زيارتكم
نتمنى لكم يوماً سعيداً
`;

      // محاولة الطباعة بالطريقة الأولى
      try {
        const response = await axios.post(
          `${backendUrl}/api/printer/print`,
          { 
            text: arabicText,
            printer: "IlyassPrinter" 
          },
          { headers: { token } }
        );
        
        if (response.data.success) {
          console.log("تمت الطباعة بنجاح");
          return;
        }
      } catch (firstError) {
        console.warn('فشلت المحاولة الأولى، جاري المحاولة بالطريقة البديلة:', firstError);
        
        // محاولة الطريقة البديلة
        try {
          const fallbackResponse = await axios.post(
            `${backendUrl}/api/printer/print-simple`,
            { 
              text: arabicText,
              printer: "IlyassPrinter" 
            },
            { headers: { token } }
          );
          
          if (fallbackResponse.data.success) {
            console.log("تمت الطباعة بنجاح باستخدام الطريقة البديلة");
            return;
          } else {
            throw new Error(fallbackResponse.data.message || 'فشل في الطباعة بالطريقة البديلة');
          }
        } catch (fallbackError) {
          console.error('فشلت كل محاولات الطباعة:', fallbackError);
          throw new Error('فشلت جميع محاولات الطباعة. الرجاء التحقق من اتصال الطابعة.');
        }
      }
    } catch (error) {
      console.error('خطأ في الطباعة:', error);
      // الرجوع إلى الطباعة عبر المتصفح
      setSelectedOrder(order);
    } finally {
      setIsPrinting(false);
    }
  };

  const handlePrintInvoice = (order) => {
    printToThermalPrinter(order);
  };

  const handleSendToCart = async (order) => {
    if (processedOrders.has(order._id)) {
      console.log("تم معالجة هذا الطلب مسبقاً");
      return;
    }

    setSendingToCart(true);
    setSentOrderId(order._id);
    
    try {
      clearCart();
      
      // ✅ حفظ الطلب في localStorage لـ Achat.jsx
      const existingPurchases = JSON.parse(localStorage.getItem("purchases")) || [];
      existingPurchases.push(order);
      localStorage.setItem("purchases", JSON.stringify(existingPurchases));

      // ✅ إضافة كل عنصر من الطلب إلى عربة التسوق
      for (const item of order.items) {
        await addToCart(item.productId || item._id, item.quantity);
      }
      
      setProcessedOrders(prev => new Set([...prev, order._id]));
      
      setTimeout(() => {
        setSendingToCart(false);
        setSentOrderId(null);
      }, 2000);
    } catch (error) {
      console.error("خطأ في الإرسال إلى عربة التسوق:", error);
      setSendingToCart(false);
      setSentOrderId(null);
    }
  };

  // ✅ وظيفة جديدة: إرسال مباشرة إلى Achat.jsx
  const handleSendToAchat = (order) => {
    const existingPurchases = JSON.parse(localStorage.getItem("purchases")) || [];
    existingPurchases.push(order);
    localStorage.setItem("purchases", JSON.stringify(existingPurchases));
    
    navigate("/achat", { 
      state: { 
        message: "تم تحميل الطلب بنجاح! يمكنك العودة إلى هذه الصفحة للطباعة في أي وقت.",
        showBackToOrders: true
      } 
    });
  };

  // ✅ وظيفة لحذف طلب من localStorage
  const handleDeleteLocalOrder = (orderId) => {
    const purchases = JSON.parse(localStorage.getItem("purchases")) || [];
    const updatedPurchases = purchases.filter(order => order._id !== orderId);
    localStorage.setItem("purchases", JSON.stringify(updatedPurchases));
    setOrderData(prev => prev.filter(order => order._id !== orderId));
  };

  // تنسيق التاريخ إلى يوم/شهر/سنة
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
  };

  // تنسيق الوقت إلى ساعة:دقيقة
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // ✅ التحقق إذا كان الطلب من localStorage
  const isLocalOrder = (order) => {
    return !order.status || order.status === 'local';
  };

  // الطباعة التلقائية عند تحديد الطلب
  useEffect(() => {
    if (selectedOrder) {
      const timeout = setTimeout(() => {
        window.print();
        setSelectedOrder(null);
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [selectedOrder]);

  useEffect(() => {
    if (location.state?.newOrder) {
      setOrderData([location.state.newOrder]);
    } else {
      loadOrderData();
    }
    
    // ✅ تحميل الطلبات من localStorage بعد تحميل الطلبات من السيرفر
    setTimeout(loadLocalStorageOrders, 500);
    
    checkPrinterConnection();
  }, [token, location.state]);

  // حالة اتصال الطابعة
  const PrinterStatus = () => {
    const statusConfig = {
      connected: {
        text: "الطابعة متصلة",
        color: "text-green-600",
        bg: "bg-green-100"
      },
      disconnected: {
        text: "الطابعة غير متصلة",
        color: "text-red-600",
        bg: "bg-red-100"
      },
      error: {
        text: "خطأ في الاتصال بالطابعة",
        color: "text-orange-600",
        bg: "bg-orange-100"
      }
    };
    
    const config = statusConfig[printerStatus] || statusConfig.disconnected;
    
    return (
      <div className={`flex items-center justify-center mb-4 px-4 py-2 rounded-lg ${config.bg} ${config.color}`}>
        <span className="text-sm font-medium">{config.text}</span>
      </div>
    );
  };

  // مكون شارة الحالة
  const StatusBadge = ({ status, isLocal }) => {
    if (isLocal) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 bg-purple-100 text-purple-800">
          <FaClock className="text-purple-500" />
          محفوظ محلياً
        </span>
      );
    }

    const statusConfig = {
      completed: {
        icon: <FaCheckCircle className="text-green-500" />,
        bg: "bg-green-100",
        text: "text-green-800",
        label: "مكتمل"
      },
      pending: {
        icon: <FaClock className="text-yellow-500" />,
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        label: "قيد الانتظار"
      },
      cancelled: {
        icon: <FaTimesCircle className="text-red-500" />,
        bg: "bg-red-100",
        text: "text-red-800",
        label: "ملغى"
      }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${config.bg} ${config.text}`}>
        {config.icon}
        {config.label}
      </span>
    );
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">سجل الطلبات</h1>
          <p className="text-gray-600">استعرض وإدارة جميع طلباتك السابقة - يمكنك الطباعة في أي وقت</p>
          
          {/* عرض حالة الطابعة */}
          <PrinterStatus />
        </div>

        {orderData.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">لا توجد طلبات سابقة</h3>
            <p className="text-gray-500">لم تقم بأي طلبات حتى الآن</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orderData.map((order) => {
              const isOrderProcessed = processedOrders.has(order._id);
              const isCurrentlySending = sendingToCart && sentOrderId === order._id;
              const isLocal = isLocalOrder(order);
              
              return (
                <div key={order._id} className="bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md border border-gray-100">
                  <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex-1">
                      <h3 className="text-white font-bold text-lg">
                        الطلب #{order._id?.slice(-6)?.toUpperCase() || 'LOCAL'}
                        {isLocal && <span className="text-blue-200 text-sm mr-2">(محفوظ محلياً)</span>}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <p className="text-blue-100 text-sm bg-blue-700/30 px-2 py-1 rounded-md">
                          {formatDate(order.createdAt)} - {formatTime(order.createdAt)}
                        </p>
                        <StatusBadge status={order.status} isLocal={isLocal} />
                        {isOrderProcessed && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            تمت الإضافة
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-white text-lg font-bold">
                      {currency} {order.amount.toFixed(2)}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex-shrink-0">
                            <img
                              src={
                                Array.isArray(item.image)
                                  ? item.image[0]
                                  : item.image || "/no-image.png"
                              }
                              alt={item.name}
                              className="w-16 h-16 rounded-lg object-cover shadow-sm"
                              onError={(e) => {
                                e.target.src = "/no-image.png";
                              }}
                            />
                          </div>
                          <div className="flex-1 text-right">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-500 mt-1">الكمية: {item.quantity}</p>
                            <p className="text-sm font-medium text-blue-600 mt-1">
                              {currency} {item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center pt-5 border-t border-gray-200 gap-4">
                      <div className="text-xl font-bold text-gray-900">
                        الإجمالي: {currency} {order.amount.toFixed(2)}
                      </div>
                      
                      <div className="flex flex-wrap gap-3">
                        {/* ✅ زر الإرسال المباشر إلى Achat.jsx */}
                        <button
                          onClick={() => handleSendToAchat(order)}
                          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg transition-colors duration-200 font-medium"
                        >
                          <FaArrowRight />
                          الذهاب إلى صفحة الشراء
                        </button>

                        {/* زر الإضافة للسلة */}
                        <button
                          onClick={() => handleSendToCart(order)}
                          disabled={isOrderProcessed || isCurrentlySending}
                          className={`flex items-center justify-center gap-2 ${
                            isOrderProcessed 
                              ? 'bg-blue-600 cursor-not-allowed' 
                              : isCurrentlySending
                                ? 'bg-blue-600'
                                : 'bg-blue-600 hover:bg-blue-700'
                          } text-white px-5 py-2.5 rounded-lg transition-colors duration-200 font-medium`}
                        >
                          {isCurrentlySending ? (
                            <>
                              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              جاري الإضافة...
                            </>
                          ) : isOrderProcessed ? (
                            <>
                              <FaCheckCircle />
                              تمت الإضافة
                            </>
                          ) : (
                            <>
                              <FaShoppingCart />
                              إضافة إلى السلة
                            </>
                          )}
                        </button>

                        {/* زر الطباعة */}
                        <button
                          onClick={() => handlePrintInvoice(order)}
                          disabled={isPrinting}
                          className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-900 text-white px-5 py-2.5 rounded-lg transition-colors duration-200 font-medium"
                        >
                          {isPrinting ? (
                            <>
                              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              جاري الطباعة...
                            </>
                          ) : (
                            <>
                              <FaPrint />
                              طباعة الفاتورة
                            </>
                          )}
                        </button>

                        {/* ✅ زر حذف الطلب المحلي */}
                        {isLocal && (
                          <button
                            onClick={() => handleDeleteLocalOrder(order._id)}
                            className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg transition-colors duration-200 font-medium"
                          >
                            <FaTrash />
                            حذف
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* أنماط الطباعة */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-container, .print-container * {
            visibility: visible;
          }
          .print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>

      {/* عرض الطباعة الاحتياطي */}
      {selectedOrder && (
        <div className="print-container hidden print:block p-8 bg-white">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">فاتورة شراء</h1>
            <p className="text-gray-600">مخبزنا اللذيذ</p>
            <p className="text-gray-600">123 شارع المخبز، المدينة</p>
            <p className="text-gray-600">الهاتف: 0987383883</p>
          </div>
          
          <div className="mb-6">
            <p><strong>رقم الفاتورة:</strong> #{selectedOrder._id?.slice(-6)?.toUpperCase() || 'LOCAL'}</p>
            <p><strong>التاريخ:</strong> {formatDate(selectedOrder.createdAt)}</p>
            <p><strong>الوقت:</strong> {formatTime(selectedOrder.createdAt)}</p>
          </div>
          
          <table className="w-full border-collapse border border-gray-300 mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-2 text-right">الصنف</th>
                <th className="border border-gray-300 p-2 text-center">الكمية</th>
                <th className="border border-gray-300 p-2 text-right">السعر</th>
                <th className="border border-gray-300 p-2 text-right">المجموع</th>
              </tr>
            </thead>
            <tbody>
              {selectedOrder.items.map((item, i) => (
                <tr key={i}>
                  <td className="border border-gray-300 p-2 text-right">{item.name}</td>
                  <td className="border border-gray-300 p-2 text-center">{item.quantity}</td>
                  <td className="border border-gray-300 p-2 text-right">{currency} {item.price.toFixed(2)}</td>
                  <td className="border border-gray-300 p-2 text-right">{currency} {(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="text-xl font-bold text-right">
            الإجمالي: {currency} {selectedOrder.amount.toFixed(2)}
          </div>
          
          <div className="mt-8 text-center text-gray-600">
            <p>شكراً لكم على زيارتكم</p>
            <p>نتمنى لكم يوماً سعيداً</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;