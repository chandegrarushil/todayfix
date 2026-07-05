"use client";

/**
 * Admin User Management Component
 * Displays registered user accounts, and allows administrators to toggle status or delete.
 */

import React, { useEffect, useState } from "react";
import { Users, UserMinus, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { adminService } from "../../../services/admin";
import { User } from "../../../types";

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ id: number } | null>(null);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await adminService.getUsers();
      setUsers(res.data || []);
      
      const stored = localStorage.getItem("todayfix_user");
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Fetch users admin error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggleStatus = async (id: number, currentStatus: "ACTIVE" | "INACTIVE") => {
    // Prevent self suspension
    if (currentUser && currentUser.id === id) {
      alert("You cannot suspend your own admin account!");
      return;
    }

    const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await adminService.changeUserStatus(id, nextStatus);
      alert(`User status changed to ${nextStatus}.`);
      loadUsers(); // reload
    } catch (err: any) {
      console.error("Change status admin error:", err);
      alert(err.response?.data?.message || "Failed to update user status.");
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (currentUser && currentUser.id === id) {
      alert("You cannot delete your own admin account!");
      return;
    }

    const confirmDelete = window.confirm("Are you sure you want to delete this user account permanently? All their business listings and reviews will be deleted!");
    if (!confirmDelete) return;

    try {
      await adminService.deleteUser(id);
      alert("User account deleted successfully.");
      loadUsers(); // reload
    } catch (err: any) {
      console.error("Delete user error:", err);
      alert(err.response?.data?.message || "Failed to delete user account.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Headings */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Users</h1>
        <p className="text-gray-500 mt-1 text-sm">View registered accounts, toggle suspension status, or delete accounts.</p>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-gray-400 italic text-sm">No users registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-50 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">User Account</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Contact Info</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-50 text-gray-700">
                {users.map((usr) => (
                  <tr key={usr.id} className="hover:bg-slate-50/40 transition-colors">
                    {/* User info */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-extrabold text-gray-950">{usr.name}</div>
                      <div className="text-[10px] text-gray-400 font-bold mt-0.5">ID: #{usr.id}</div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium">{usr.email}</div>
                      <div className="text-xs text-gray-400">{usr.phone}</div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          usr.role === "ADMIN"
                            ? "bg-purple-50 text-purple-600 border border-purple-100"
                            : "bg-blue-50 text-blue-600 border border-blue-100"
                        }`}
                      >
                        {usr.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          usr.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : "bg-red-50 text-red-600 border-red-100"
                        }`}
                      >
                        {usr.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-semibold space-x-2">
                      <button
                        onClick={() => handleToggleStatus(usr.id, usr.status)}
                        className={`px-3 py-1.5 rounded-xl border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          usr.status === "ACTIVE"
                            ? "bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100"
                            : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100"
                        }`}
                      >
                        {usr.status === "ACTIVE" ? (
                          <>
                            <ToggleRight className="h-4 w-4" />
                            <span>Suspend</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-4 w-4" />
                            <span>Activate</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(usr.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-xl border border-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5 inline mr-1" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
