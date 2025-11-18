import React, { useEffect, useState } from "react";
import axios from "axios";

const EmployerPage = () => {
  const [articles, setArticles] = useState([{ id: Date.now(), name: "", price: "", date: "", time: "" }]);
  const [totalArticles, setTotalArticles] = useState(0);
  const [employers, setEmployers] = useState([]);
  const [advances, setAdvances] = useState([{ id: Date.now(), name: "", advance: "", salary: 0, remaining: 0, date: "", time: "" }]);
  const [absences, setAbsences] = useState([{ id: Date.now(), name: "", startDate: "", endDate: "", days: 0, reason: "", date: "", time: "" }]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [securityCode, setSecurityCode] = useState("");
  const [deleteAction, setDeleteAction] = useState(null);
  const [editAction, setEditAction] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [editingTable, setEditingTable] = useState("");

  // دالة لتنسيق التاريخ بالشكل المطلوب (10/09/25)
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
  };

  // دالة لتنسيق الوقت بالشكل المطلوب (23:34)
  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // الحصول على التاريخ والوقت الحالي
  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: formatDate(now),
      time: formatTime(now)
    };
  };

  // ✅ Load data from localStorage & fetch employers
  useEffect(() => {
    // Load articles from localStorage
    const savedArticles = localStorage.getItem("articles");
    if (savedArticles) {
      try {
        const parsedArticles = JSON.parse(savedArticles);
        if (Array.isArray(parsedArticles) && parsedArticles.length > 0) {
          setArticles(parsedArticles);
        }
      } catch (error) {
        console.error("Error parsing articles from localStorage:", error);
      }
    }

    // Load advances from localStorage
    const savedAdvances = localStorage.getItem("advances");
    if (savedAdvances) {
      try {
        const parsedAdvances = JSON.parse(savedAdvances);
        if (Array.isArray(parsedAdvances) && parsedAdvances.length > 0) {
          setAdvances(parsedAdvances);
        }
      } catch (error) {
        console.error("Error parsing advances from localStorage:", error);
      }
    }

    // Load absences from localStorage
    const savedAbsences = localStorage.getItem("absences");
    if (savedAbsences) {
      try {
        const parsedAbsences = JSON.parse(savedAbsences);
        if (Array.isArray(parsedAbsences) && parsedAbsences.length > 0) {
          setAbsences(parsedAbsences);
        }
      } catch (error) {
        console.error("Error parsing absences from localStorage:", error);
      }
    }

    // Fetch employers from API
    const fetchEmployers = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/employers`);
        if (res.data.success) setEmployers(res.data.employers);
      } catch (err) {
        console.error("خطأ أثناء جلب الموظفين:", err);
      }
    };
    fetchEmployers();
  }, []);

  // Save to localStorage whenever articles change
  useEffect(() => {
    const hasArticleData = articles.some(article => article.name || article.price);
    if (hasArticleData) {
      localStorage.setItem("articles", JSON.stringify(articles));
    }
  }, [articles]);

  // Save to localStorage whenever advances change
  useEffect(() => {
    const hasAdvanceData = advances.some(advance => advance.name || advance.advance);
    if (hasAdvanceData) {
      localStorage.setItem("advances", JSON.stringify(advances));
    }
  }, [advances]);

  // Save to localStorage whenever absences change
  useEffect(() => {
    const hasAbsenceData = absences.some(absence => absence.name || absence.startDate);
    if (hasAbsenceData) {
      localStorage.setItem("absences", JSON.stringify(absences));
    }
  }, [absences]);

  // Total price calculation
  useEffect(() => {
    const total = articles.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0);
    setTotalArticles(total);
  }, [articles]);

  // دالة الطباعة
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const currentDate = new Date();
    const printDate = formatDate(currentDate);
    const printTime = formatTime(currentDate);

    const printContent = `
      <!DOCTYPE html>
      <html dir="rtl">
      <head>
          <title>تقرير يومي - ${printDate}</title>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Arial', sans-serif;
              margin: 20px;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .header h1 {
              color: #2c5aa0;
              margin: 0;
            }
            .print-date {
              text-align: center;
              color: #666;
              margin-bottom: 20px;
            }
            .section {
              margin-bottom: 30px;
              page-break-inside: avoid;
            }
            .section-title {
              background-color: #f0f0f0;
              padding: 10px;
              border-right: 4px solid;
              margin-bottom: 15px;
              font-weight: bold;
              font-size: 18px;
            }
            .articles-section .section-title { border-color: #3b82f6; }
            .advances-section .section-title { border-color: #10b981; }
            .absences-section .section-title { border-color: #8b5cf6; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 15px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: right;
              font-size: 14px;
            }
            th {
              background-color: #f8f9fa;
              font-weight: bold;
            }
            .total {
              background-color: #e8f4fd;
              padding: 10px;
              border-radius: 5px;
              margin-top: 10px;
              font-weight: bold;
              text-align: center;
            }
            .no-data {
              text-align: center;
              color: #666;
              padding: 20px;
              font-style: italic;
            }
            @media print {
              body { margin: 0; }
              .section { page-break-inside: avoid; }
            }
          </style>
      </head>
      <body>
        <div class="header">
          <h1>تقرير يومي - نظام إدارة الموظفين</h1>
          <div class="print-date">
            تم الطباعة في: ${printDate} - ${printTime}
          </div>
        </div>

        <!-- قسم المواد المستعملة -->
        <div class="section articles-section">
          <div class="section-title">📦 المواد المستعملة</div>
          ${
            articles.filter(item => item.name && item.price).length > 0 
              ? `
                <table>
                  <thead>
                    <tr>
                      <th>المادة</th>
                      <th>السعر</th>
                      <th>التاريخ</th>
                      <th>الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${articles.filter(item => item.name && item.price).map(item => `
                      <tr>
                        <td>${item.name}</td>
                        <td>${parseFloat(item.price).toFixed(2)} درهم</td>
                        <td>${item.date || '-'}</td>
                        <td>${item.time || '-'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
                <div class="total">
                  الإجمالي: ${totalArticles.toFixed(2)} درهم
                </div>
              `
              : '<div class="no-data">لا توجد بيانات للمواد المستعملة</div>'
          }
        </div>

        <!-- قسم السلف للموظفين -->
        <div class="section advances-section">
          <div class="section-title">💵 السلف للموظفين</div>
          ${
            advances.filter(item => item.name && item.advance).length > 0
              ? `
                <table>
                  <thead>
                    <tr>
                      <th>اسم الموظف</th>
                      <th>السلفة</th>
                      <th>الراتب الأسبوعي</th>
                      <th>الباقي</th>
                      <th>التاريخ</th>
                      <th>الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${advances.filter(item => item.name && item.advance).map(item => `
                      <tr>
                        <td>${item.name}</td>
                        <td>${parseFloat(item.advance).toFixed(2)} درهم</td>
                        <td>${item.salary.toFixed(2)} درهم</td>
                        <td>${item.remaining.toFixed(2)} درهم</td>
                        <td>${item.date || '-'}</td>
                        <td>${item.time || '-'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `
              : '<div class="no-data">لا توجد بيانات للسلف</div>'
          }
        </div>

        <!-- قسم إدارة الغياب -->
        <div class="section absences-section">
          <div class="section-title">📅 إدارة الغياب</div>
          ${
            absences.filter(item => item.name && item.startDate).length > 0
              ? `
                <table>
                  <thead>
                    <tr>
                      <th>اسم الموظف</th>
                      <th>من</th>
                      <th>إلى</th>
                      <th>الأيام</th>
                      <th>السبب</th>
                      <th>التاريخ</th>
                      <th>الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${absences.filter(item => item.name && item.startDate).map(item => `
                      <tr>
                        <td>${item.name}</td>
                        <td>${formatDate(item.startDate)}</td>
                        <td>${formatDate(item.endDate)}</td>
                        <td>${item.days} يوم</td>
                        <td>${item.reason || '-'}</td>
                        <td>${item.date || '-'}</td>
                        <td>${item.time || '-'}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              `
              : '<div class="no-data">لا توجد بيانات للغياب</div>'
          }
        </div>

        <!-- ملخص -->
        <div class="section">
          <div class="section-title">📊 ملخص عام</div>
          <table>
            <thead>
              <tr>
                <th>اسم الموظف</th>
                <th>الراتب الأسبوعي</th>
                <th>إجمالي السلف</th>
                <th>أيام الغياب</th>
                <th>المتبقي</th>
              </tr>
            </thead>
            <tbody>
              ${employers.map(emp => {
                const totalAbsenceDays = absences
                  .filter(absence => absence.name === emp.fullName && absence.days > 0)
                  .reduce((total, absence) => total + absence.days, 0);
                
                const totalAdvances = advances
                  .filter(advance => advance.name === emp.fullName && advance.advance)
                  .reduce((total, advance) => total + (parseFloat(advance.advance) || 0), 0);
                
                const remainingSalary = emp.weeklySalary - totalAdvances;
                
                return `
                  <tr>
                    <td>${emp.fullName}</td>
                    <td>${emp.weeklySalary.toFixed(2)} درهم</td>
                    <td>${totalAdvances.toFixed(2)} درهم</td>
                    <td>${totalAbsenceDays} يوم</td>
                    <td>${remainingSalary.toFixed(2)} درهم</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div style="text-align: center; margin-top: 40px; color: #666; font-size: 12px;">
          تم إنشاء هذا التقرير تلقائياً من نظام إدارة الموظفين
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    
    // انتظر قليلاً لتحميل المحتوى ثم اطبع
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  // باقي الدوال تبقى كما هي...
  const handleArticleChange = (index, field, value) => {
    const updated = [...articles];
    updated[index][field] = value;
    
    if ((field === "name" || field === "price") && value) {
      const { date, time } = getCurrentDateTime();
      updated[index].date = date;
      updated[index].time = time;
    }
    
    setArticles(updated);
  };

  const handleAdvanceChange = (index, field, value) => {
    const updated = [...advances];
    updated[index][field] = value;

    if (field === "name") {
      const emp = employers.find(e => e.fullName === value);
      if (emp) {
        updated[index].salary = emp.weeklySalary;
        updated[index].remaining = emp.weeklySalary;
        
        const totalTaken = updated
          .filter(a => a.name === value && a.advance)
          .reduce((sum, a) => sum + (parseFloat(a.advance) || 0), 0);
        
        updated[index].remaining = emp.weeklySalary - totalTaken;
      }
    }

    if (field === "advance") {
      const selectedName = updated[index].name;
      if (selectedName) {
        const totalTaken = updated
          .filter(a => a.name === selectedName)
          .reduce((sum, a, idx2) => {
            const advanceValue = idx2 === index ? (parseFloat(value) || 0) : (parseFloat(a.advance) || 0);
            return sum + advanceValue;
          }, 0);
        
        const emp = employers.find(e => e.fullName === selectedName);
        if (emp) {
          updated[index].remaining = emp.weeklySalary - totalTaken;
          updated[index].salary = emp.weeklySalary;
        }
        
        const { date, time } = getCurrentDateTime();
        updated[index].date = date;
        updated[index].time = time;
      }
    }

    setAdvances(updated);
  };

  const handleAbsenceChange = (index, field, value) => {
    const updated = [...absences];
    updated[index][field] = value;

    if ((field === "startDate" || field === "endDate") && updated[index].startDate && updated[index].endDate) {
      const start = new Date(updated[index].startDate);
      const end = new Date(updated[index].endDate);
      
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      
      updated[index].days = diffDays;
      
      const { date, time } = getCurrentDateTime();
      updated[index].date = date;
      updated[index].time = time;
    }

    setAbsences(updated);
  };

  const addAdvanceRow = () => {
    setAdvances([...advances, { id: Date.now(), name: "", advance: "", salary: 0, remaining: 0, date: "", time: "" }]);
  };

  const addArticleRow = () => {
    setArticles([...articles, { id: Date.now(), name: "", price: "", date: "", time: "" }]);
  };

  const addAbsenceRow = () => {
    setAbsences([...absences, { id: Date.now(), name: "", startDate: "", endDate: "", days: 0, reason: "", date: "", time: "" }]);
  };

  const confirmDelete = (action, item, table) => {
    setDeleteAction(() => action);
    setEditingItem(item);
    setEditingTable(table);
    setShowDeleteModal(true);
    setSecurityCode("");
    setErrorMessage("");
  };

  const confirmEdit = (action, item, table) => {
    setEditAction(() => action);
    setEditingItem(item);
    setEditingTable(table);
    setShowEditModal(true);
    setSecurityCode("");
    setErrorMessage("");
  };

  const executeAction = (isDelete = false) => {
    if (securityCode === "2345") {
      if (isDelete) {
        deleteAction(editingItem, editingTable);
        setShowDeleteModal(false);
      } else {
        editAction(editingItem, editingTable);
        setShowEditModal(false);
        setSuccessMessage("تم حفظ التعديلات بنجاح!");
        setTimeout(() => setSuccessMessage(""), 3000);
      }
      setSecurityCode("");
      setEditingItem(null);
      setEditingTable("");
    } else {
      setErrorMessage("الكود غير صحيح. يرجى المحاولة مرة أخرى.");
    }
  };

  const saveItem = (item, table) => {
    const updatedItem = { ...item, isSaved: true };
    
    if (table === "articles") {
      const updatedArticles = articles.map(article => 
        article.id === item.id ? updatedItem : article
      );
      setArticles(updatedArticles);
      localStorage.setItem("articles", JSON.stringify(updatedArticles));
    } else if (table === "advances") {
      const updatedAdvances = advances.map(advance => 
        advance.id === item.id ? updatedItem : advance
      );
      setAdvances(updatedAdvances);
      localStorage.setItem("advances", JSON.stringify(updatedAdvances));
    } else if (table === "absences") {
      const updatedAbsences = absences.map(absence => 
        absence.id === item.id ? updatedItem : absence
      );
      setAbsences(updatedAbsences);
      localStorage.setItem("absences", JSON.stringify(updatedAbsences));
    }
    
    setSuccessMessage("تم حفظ العنصر بنجاح!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const editItem = (item, table) => {
    const updatedItem = { ...item, isSaved: false };
    
    if (table === "articles") {
      const updatedArticles = articles.map(article => 
        article.id === item.id ? updatedItem : article
      );
      setArticles(updatedArticles);
    } else if (table === "advances") {
      const updatedAdvances = advances.map(advance => 
        advance.id === item.id ? updatedItem : advance
      );
      setAdvances(updatedAdvances);
    } else if (table === "absences") {
      const updatedAbsences = absences.map(absence => 
        absence.id === item.id ? updatedItem : absence
      );
      setAbsences(updatedAbsences);
    }
  };

  const deleteItem = (item, table) => {
    if (table === "articles") {
      const updatedArticles = articles.filter(article => article.id !== item.id);
      setArticles(updatedArticles.length > 0 ? updatedArticles : [{ id: Date.now(), name: "", price: "", date: "", time: "" }]);
      localStorage.setItem("articles", JSON.stringify(updatedArticles));
    } else if (table === "advances") {
      const updatedAdvances = advances.filter(advance => advance.id !== item.id);
      setAdvances(updatedAdvances.length > 0 ? updatedAdvances : [{ id: Date.now(), name: "", advance: "", salary: 0, remaining: 0, date: "", time: "" }]);
      localStorage.setItem("advances", JSON.stringify(updatedAdvances));
    } else if (table === "absences") {
      const updatedAbsences = absences.filter(absence => absence.id !== item.id);
      setAbsences(updatedAbsences.length > 0 ? updatedAbsences : [{ id: Date.now(), name: "", startDate: "", endDate: "", days: 0, reason: "", date: "", time: "" }]);
      localStorage.setItem("absences", JSON.stringify(updatedAbsences));
    }
    
    setSuccessMessage("تم حذف العنصر بنجاح!");
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  const clearArticles = () => {
    setArticles([{ id: Date.now(), name: "", price: "", date: "", time: "" }]);
    localStorage.removeItem("articles");
  };

  const clearAdvances = () => {
    setAdvances([{ id: Date.now(), name: "", advance: "", salary: 0, remaining: 0, date: "", time: "" }]);
    localStorage.removeItem("advances");
  };

  const clearAbsences = () => {
    setAbsences([{ id: Date.now(), name: "", startDate: "", endDate: "", days: 0, reason: "", date: "", time: "" }]);
    localStorage.removeItem("absences");
  };

  const getTotalAbsenceDays = (employeeName) => {
    return absences
      .filter(absence => absence.name === employeeName && absence.days > 0)
      .reduce((total, absence) => total + absence.days, 0);
  };

  const getTotalAdvances = (employeeName) => {
    return advances
      .filter(advance => advance.name === employeeName && advance.advance)
      .reduce((total, advance) => total + (parseFloat(advance.advance) || 0), 0);
  };

  return (
    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96">
            <h3 className="text-xl font-bold text-red-600 mb-4 text-center">تأكيد الحذف</h3>
            <p className="mb-4 text-right">يرجى إدخال الكود <span className="font-bold">2345</span> لتأكيد عملية الحذف:</p>
            <input
              type="password"
              value={securityCode}
              onChange={(e) => setSecurityCode(e.target.value)}
              className="border border-gray-300 p-2 w-full rounded mb-2 text-center"
              placeholder="أدخل الكود هنا"
            />
            {errorMessage && <p className="text-red-500 mb-2 text-center">{errorMessage}</p>}
            <div className="flex justify-between mt-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                إلغاء
              </button>
              <button
                onClick={() => executeAction(true)}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                تأكيد الحذف
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Confirmation Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96">
            <h3 className="text-xl font-bold text-blue-600 mb-4 text-center">تأكيد التعديل</h3>
            <p className="mb-4 text-right">يرجى إدخال الكود <span className="font-bold">2345</span> لتأكيد عملية التعديل:</p>
            <input
              type="password"
              value={securityCode}
              onChange={(e) => setSecurityCode(e.target.value)}
              className="border border-gray-300 p-2 w-full rounded mb-2 text-center"
              placeholder="أدخل الكود هنا"
            />
            {errorMessage && <p className="text-red-500 mb-2 text-center">{errorMessage}</p>}
            <div className="flex justify-between mt-4">
              <button
                onClick={() => setShowEditModal(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition"
              >
                إلغاء
              </button>
              <button
                onClick={() => executeAction(false)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
              >
                تأكيد التعديل
              </button>
            </div>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white p-4 rounded-lg shadow-lg z-50">
          {successMessage}
        </div>
      )}

      <div className="flex justify-between items-center mb-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-blue-800 pt-2">نظام إدارة الموظفين</h1>
        <button
          onClick={handlePrint}
          className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition flex items-center gap-2 shadow-lg"
        >
          🖨️ طباعة التقرير اليومي
        </button>
      </div>

      {/* باقي الكود يبقى كما هو */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-7xl mx-auto">
        {/* المواد المستعملة */}
        <div className="bg-white rounded-lg shadow-md p-4 border border-blue-200">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-blue-700">📦 المواد المستعملة</h2>
            <div className="flex gap-2">
              <button onClick={addArticleRow} className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600 transition flex items-center gap-1">
                ➕ إضافة
              </button>
              <button onClick={() => confirmDelete(clearArticles, null, "articles")} className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition flex items-center gap-1">
                🗑 مسح الكل
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border border-blue-200 p-1 text-right">المادة</th>
                  <th className="border border-blue-200 p-1 text-right">السعر</th>
                  <th className="border border-blue-200 p-1 text-right">التاريخ</th>
                  <th className="border border-blue-200 p-1 text-right">الوقت</th>
                  <th className="border border-blue-200 p-1 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-blue-50 transition-colors">
                    <td className="border border-blue-200 p-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={e => handleArticleChange(idx, "name", e.target.value)}
                        className="border border-gray-300 p-1 w-full rounded text-right text-xs"
                        placeholder="اسم المادة"
                        readOnly={item.isSaved}
                      />
                    </td>
                    <td className="border border-blue-200 p-1">
                      <input
                        type="number"
                        value={item.price}
                        onChange={e => handleArticleChange(idx, "price", e.target.value)}
                        className="border border-gray-300 p-1 w-full rounded text-right text-xs"
                        placeholder="السعر"
                        readOnly={item.isSaved}
                      />
                    </td>
                    <td className="border border-blue-200 p-1 text-center text-xs">{item.date || "-"}</td>
                    <td className="border border-blue-200 p-1 text-center text-xs">{item.time || "-"}</td>
                    <td className="border border-blue-200 p-1 text-center">
                      <div className="flex justify-center gap-1">
                        {!item.isSaved ? (
                          <button 
                            onClick={() => saveItem(item, "articles")}
                            className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition"
                          >
                            حفظ
                          </button>
                        ) : (
                          <>
                            <button 
                              onClick={() => confirmEdit(editItem, item, "articles")}
                              className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition"
                            >
                              تعديل
                            </button>
                            <button 
                              onClick={() => confirmDelete(deleteItem, item, "articles")}
                              className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                            >
                              حذف
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-3 font-bold text-blue-800 text-center p-2 bg-blue-100 rounded text-sm">
            الإجمالي: {totalArticles.toFixed(2)} درهم
          </div>
        </div>

        {/* السلف للموظفين */}
        <div className="bg-white rounded-lg shadow-md p-4 border border-green-200">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-lg font-bold text-green-700">💵 السلف للموظفين</h2>
            <div className="flex gap-2">
              <button onClick={addAdvanceRow} className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600 transition flex items-center gap-1">
                ➕ إضافة
              </button>
              <button onClick={() => confirmDelete(clearAdvances, null, "advances")} className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition flex items-center gap-1">
                🗑 مسح الكل
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-green-100">
                  <th className="border border-green-200 p-1 text-right">اسم الموظف</th>
                  <th className="border border-green-200 p-1 text-right">السلفة</th>
                  <th className="border border-green-200 p-1 text-right">الباقي</th>
                  <th className="border border-green-200 p-1 text-right">التاريخ</th>
                  <th className="border border-green-200 p-1 text-right">الوقت</th>
                  <th className="border border-green-200 p-1 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {advances.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-green-50 transition-colors">
                    <td className="border border-green-200 p-1">
                      <select
                        value={item.name}
                        onChange={e => handleAdvanceChange(idx, "name", e.target.value)}
                        className="border border-gray-300 p-1 w-full rounded text-right text-xs"
                        disabled={item.isSaved}
                      >
                        <option value="">اختر موظف</option>
                        {employers.map(emp => <option key={emp._id} value={emp.fullName}>{emp.fullName}</option>)}
                      </select>
                    </td>
                    <td className="border border-green-200 p-1">
                      <input
                        type="number"
                        value={item.advance}
                        onChange={e => handleAdvanceChange(idx, "advance", e.target.value)}
                        className="border border-gray-300 p-1 w-full rounded text-right text-xs"
                        placeholder="المبلغ"
                        readOnly={item.isSaved}
                      />
                    </td>
                    <td className="border border-green-200 p-1 text-center text-xs">{item.remaining.toFixed(2)} درهم</td>
                    <td className="border border-green-200 p-1 text-center text-xs">{item.date || "-"}</td>
                    <td className="border border-green-200 p-1 text-center text-xs">{item.time || "-"}</td>
                    <td className="border border-green-200 p-1 text-center">
                      <div className="flex justify-center gap-1">
                        {!item.isSaved ? (
                          <button 
                            onClick={() => saveItem(item, "advances")}
                            className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition"
                          >
                            حفظ
                          </button>
                        ) : (
                          <>
                            <button 
                              onClick={() => confirmEdit(editItem, item, "advances")}
                              className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition"
                            >
                              تعديل
                            </button>
                            <button 
                              onClick={() => confirmDelete(deleteItem, item, "advances")}
                              className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                            >
                              حذف
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* إدارة الغياب */}
      <div className="mt-4 bg-white rounded-lg shadow-md p-4 max-w-7xl mx-auto border border-purple-200">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-bold text-purple-700">📅 إدارة الغياب</h2>
          <div className="flex gap-2">
            <button onClick={addAbsenceRow} className="bg-purple-500 text-white px-3 py-1 rounded text-xs hover:bg-purple-600 transition flex items-center gap-1">
              ➕ إضافة
            </button>
            <button onClick={() => confirmDelete(clearAbsences, null, "absences")} className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition flex items-center gap-1">
              🗑 مسح الكل
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-purple-100">
                <th className="border border-purple-200 p-1 text-right">اسم الموظف</th>
                <th className="border border-purple-200 p-1 text-right">من</th>
                <th className="border border-purple-200 p-1 text-right">إلى</th>
                <th className="border border-purple-200 p-1 text-right">الأيام</th>
                <th className="border border-purple-200 p-1 text-right">التاريخ</th>
                <th className="border border-purple-200 p-1 text-right">الوقت</th>
                <th className="border border-purple-200 p-1 text-right">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {absences.map((item, idx) => (
                <tr key={item.id} className="hover:bg-purple-50 transition-colors">
                  <td className="border border-purple-200 p-1">
                    <select
                      value={item.name}
                      onChange={e => handleAbsenceChange(idx, "name", e.target.value)}
                      className="border border-gray-300 p-1 w-full rounded text-right text-xs"
                      disabled={item.isSaved}
                    >
                      <option value="">اختر موظف</option>
                      {employers.map(emp => <option key={emp._id} value={emp.fullName}>{emp.fullName}</option>)}
                    </select>
                  </td>
                  <td className="border border-purple-200 p-1">
                    <input
                      type="date"
                      value={item.startDate}
                      onChange={e => handleAbsenceChange(idx, "startDate", e.target.value)}
                      className="border border-gray-300 p-1 w-full rounded text-xs"
                      readOnly={item.isSaved}
                    />
                  </td>
                  <td className="border border-purple-200 p-1">
                    <input
                      type="date"
                      value={item.endDate}
                      onChange={e => handleAbsenceChange(idx, "endDate", e.target.value)}
                      className="border border-gray-300 p-1 w-full rounded text-xs"
                      readOnly={item.isSaved}
                    />
                  </td>
                  <td className="border border-purple-200 p-1 text-center text-xs">{item.days} يوم</td>
                  <td className="border border-purple-200 p-1 text-center text-xs">{item.date || "-"}</td>
                  <td className="border border-purple-200 p-1 text-center text-xs">{item.time || "-"}</td>
                  <td className="border border-purple-200 p-1 text-center">
                    <div className="flex justify-center gap-1">
                      {!item.isSaved ? (
                        <button 
                          onClick={() => saveItem(item, "absences")}
                          className="bg-green-500 text-white px-2 py-1 rounded text-xs hover:bg-green-600 transition"
                        >
                          حفظ
                        </button>
                      ) : (
                        <>
                          <button 
                            onClick={() => confirmEdit(editItem, item, "absences")}
                            className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600 transition"
                          >
                            تعديل
                          </button>
                          <button 
                            onClick={() => confirmDelete(deleteItem, item, "absences")}
                            className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition"
                          >
                            حذف
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* إجمالي أيام الغياب والسلف */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-4 max-w-7xl mx-auto">
        <h2 className="text-lg font-bold text-gray-700 mb-4 text-center border-b-2 border-gray-100 pb-2">📊 إجمالي أيام الغياب والسلف لكل موظف</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {employers.map(emp => {
            const totalAbsenceDays = getTotalAbsenceDays(emp.fullName);
            const totalAdvances = getTotalAdvances(emp.fullName);
            const remainingSalary = emp.weeklySalary - totalAdvances;
            
            return (
              <div key={emp._id} className="bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg border border-blue-200 shadow-sm">
                <h3 className="font-bold text-blue-800 text-base mb-2 text-center">{emp.fullName}</h3>
                
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">الراتب الأساسي:</span>
                    <span className="font-semibold text-blue-700 text-xs">{emp.weeklySalary.toFixed(2)} درهم</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">إجمالي السلف:</span>
                    <span className="font-semibold text-red-600 text-xs">
                      {totalAdvances.toFixed(2)} درهم
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">أيام الغياب:</span>
                    <span className="font-semibold text-orange-600 text-xs">
                      {totalAbsenceDays} يوم
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center pt-1 border-t border-blue-100">
                    <span className="text-xs font-medium text-gray-700">المتبقي:</span>
                    <span className="font-bold text-green-600 text-xs">
                      {remainingSalary.toFixed(2)} درهم
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* تاريخ ووقت النظام */}
      <div className="mt-4 text-center text-xs text-gray-500 pb-2">
        آخر تحديث: {formatDate(new Date())} {formatTime(new Date())}
      </div>
    </div>
  );
};

export default EmployerPage;