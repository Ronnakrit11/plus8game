"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Settings, Users, Package, DollarSign, Activity, FileText, Gamepad2, CreditCard } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSales: 0,
    todayOrders: 0,
    totalOrders: 0,
  });

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(res => {
        if (res.status === 401) {
          router.push("/auth");
          return null;
        }
        if (res.status === 403) {
          router.push("/dashboard");
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data) {
          setStats({
            totalUsers: data.totalUsers || 0,
            totalSales: data.totalSales || 0,
            todayOrders: data.todayOrders || 0,
            totalOrders: data.totalOrders || 0,
          });
        }
      })
      .catch(err => {
        console.error("Error fetching stats:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
              <Settings className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                จัดการหลังบ้าน
              </h1>
              <p className="text-gray-600">ระบบจัดการสำหรับผู้ดูแลระบบ</p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">ผู้ใช้ทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-900">
                  {loading ? (
                    <span className="inline-block w-16 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    stats.totalUsers
                  )}
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">ยอดขายทั้งหมด</p>
                <p className="text-2xl font-bold text-green-600">
                  {loading ? (
                    <span className="inline-block w-24 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    `฿${stats.totalSales.toFixed(2)}`
                  )}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">คำสั่งซื้อวันนี้</p>
                <p className="text-2xl font-bold text-orange-600">
                  {loading ? (
                    <span className="inline-block w-12 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    stats.todayOrders
                  )}
                </p>
              </div>
              <Package className="w-10 h-10 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">ยอดขายทั้งหมด</p>
                <p className="text-2xl font-bold text-purple-600">
                  {loading ? (
                    <span className="inline-block w-12 h-8 bg-gray-200 rounded animate-pulse" />
                  ) : (
                    stats.totalOrders
                  )}
                </p>
              </div>
              <Activity className="w-10 h-10 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Admin Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href="/admin/users"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                จัดการผู้ใช้
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              ดู แก้ไข และจัดการข้อมูลผู้ใช้ทั้งหมด
            </p>
          </Link>

          <Link
            href="/admin/products"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-green-600 transition-colors">
                จัดการสินค้า
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              จัดการสินค้าแอพพรีเมี่ยมและสต็อก
            </p>
          </Link>

          <Link
            href="/admin/games-management"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mr-4">
                <Gamepad2 className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                จัดการเกม
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              จัดการเกมเติมเงิน, Packages และการเรียงลำดับ
            </p>
          </Link>

          <Link
            href="/admin/cards-management"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mr-4">
                <CreditCard className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                จัดการบัตรเติมเงิน
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              จัดการบัตรเติมเงิน, Card Options และการเรียงลำดับ
            </p>
          </Link>

          <Link
            href="/admin/articles"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mr-4">
                <FileText className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-pink-600 transition-colors">
                บทความ
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              จัดการบทความและเนื้อหา SEO
            </p>
          </Link>

          <Link
            href="/admin/orders"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <Activity className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                ประวัติคำสั่งซื้อ
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              ดูประวัติการสั่งซื้อทั้งหมดของระบบ
            </p>
          </Link>

          <Link
            href="/admin/transactions"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                ประวัติการเติมเงิน
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              ตรวจสอบและจัดการการเติมเงินของผู้ใช้
            </p>
          </Link>

          <Link
            href="/admin/settings"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mr-4">
                <Settings className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-red-600 transition-colors">
                ตั้งค่าระบบ
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              ตั้งค่าและปรับแต่งระบบ API Keys และอื่นๆ
            </p>
          </Link>

          <Link
            href="/admin/website-settings"
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mr-4">
                <Settings className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-teal-600 transition-colors">
                ตั้งค่าเว็บไซต์
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              จัดการข้อมูลเว็บไซต์ โลโก้ และการตั้งค่าทั่วไป
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
