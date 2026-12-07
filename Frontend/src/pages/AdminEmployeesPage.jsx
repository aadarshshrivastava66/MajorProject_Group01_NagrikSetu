import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import backendApi from "../api/backendApi";
import { useAuth } from "../context/AuthContext";

const ROLE_LABELS = {
  gov: { label: "Officer", style: "bg-blue-50 text-blue-700 border-blue-200" },
  fieldworker: { label: "Field Worker", style: "bg-purple-50 text-purple-700 border-purple-200" },
};

function AdminEmployeesPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [roleFilter, setRoleFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [removingEmployee, setRemovingEmployee] = useState(null); // employee shown in confirm modal
  const [removing, setRemoving] = useState(false);

  // Only admin can open this page
  useEffect(() => {
    if (!authLoading) {
      if (!user) navigate("/login");
      else if (user.role !== "admin") navigate("/");
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user?.role === "admin") fetchEmployees();
  }, [user]);

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await backendApi.get("/admin/employees");
      setEmployees(data.employees);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await backendApi.delete(`/admin/employees/${removingEmployee._id}`);
      // Remove from the list without refetching
      setEmployees((prev) => prev.filter((e) => e._id !== removingEmployee._id));
      setRemovingEmployee(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove employee");
    } finally {
      setRemoving(false);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const matchesRole = roleFilter === "All" || emp.role === roleFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      emp.name.toLowerCase().includes(query) ||
      emp.email.toLowerCase().includes(query);
    return matchesRole && matchesSearch;
  });

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#1a56db] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Top bar */}
      <div className="bg-[#0f1923] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/gov/dashboard" className="text-white/60 hover:text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </Link>
            <div>
              <h1 className="text-sm font-bold text-white">Manage Employees</h1>
              <p className="text-xs text-white/40">Officers and field workers</p>
            </div>
          </div>
          <Link
            to="/employeeRegister"
            className="px-4 py-2 rounded-xl bg-[#1a56db] hover:bg-[#1140a8] text-white text-xs font-bold transition-all"
          >
            + Add Employee
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search by name or email..."
              className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2.5 text-sm rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
            >
              <option value="All">All Roles</option>
              <option value="gov">Officers</option>
              <option value="fieldworker">Field Workers</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Employees table */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-bold text-[#0f1923]">All Employees</h2>
            <span className="text-xs text-gray-400">{filteredEmployees.length} employees</span>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">👥</div>
              <p className="text-sm text-gray-500">No employees found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left">
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">City</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp._id} className="hover:bg-gray-50 transition-all">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#1a56db] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {emp.name?.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold text-[#0f1923]">{emp.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-500">{emp.email}</td>
                      <td className="px-4 py-4 text-xs text-gray-600">{emp.city || "—"}</td>
                      <td className="px-4 py-4 text-xs text-gray-600">{emp.department || "—"}</td>
                      <td className="px-4 py-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${ROLE_LABELS[emp.role]?.style}`}>
                          {ROLE_LABELS[emp.role]?.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setRemovingEmployee(emp)}
                          className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-all"
                        >
                          Remove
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

      {/* Confirm remove modal */}
      {removingEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-[#0f1923] mb-2">Remove employee?</h3>
            <p className="text-sm text-gray-600 mb-2">
              You are about to remove <strong>{removingEmployee.name}</strong> ({removingEmployee.email}).
            </p>
            {removingEmployee.role === "fieldworker" && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-2">
                Their unfinished issues will become unassigned and can be assigned to someone else.
              </p>
            )}
            <p className="text-xs text-gray-400 mb-5">This cannot be undone.</p>

            <div className="flex gap-3">
              <button
                onClick={() => setRemovingEmployee(null)}
                disabled={removing}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRemove}
                disabled={removing}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50"
              >
                {removing ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEmployeesPage;