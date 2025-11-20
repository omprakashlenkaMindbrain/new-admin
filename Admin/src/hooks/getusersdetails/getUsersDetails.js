import { useEffect, useState } from "react";

export function useUsers(initialPage = 1, initialLimit = 10) {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [errorUsers, setErrorUsers] = useState(null);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(initialLimit);

  const fetchUsers = async (page = currentPage, limitPerPage = limit) => {
    setLoadingUsers(true);
    setErrorUsers(null);
    try {
      const res = await fetch(`https://api.mybmpl.com/api/user/Alldetails?page=${page}&limit=${limitPerPage}`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const json = await res.json();

      const mappedUsers = json.data.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.mobno,
        kycStatus:
          u.kyc?.status === "approved"
            ? "Verified"
            : u.kyc?.status === "rejected"
              ? "Rejected"
              : "Pending",
        subscription: u.plan
          ? `${u.plan.plan_name.charAt(0).toUpperCase() + u.plan.plan_name.slice(1)} Plan`
          : "None",
        reviewedAt: null,
        rejectionReason: "",
        createdAt: null,
        kycDocs: u.kyc,
        planDocs: u.plan,
      }));
      setUsers(mappedUsers);
      setCurrentPage(json.pagination.currentPage);
      setTotalPages(json.pagination.totalPages);
      setLimit(json.pagination.limit);
    } catch (err) {
      setErrorUsers(err.message);
      console.error("Failed to fetch users:", err);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers(currentPage, limit);
  }, [currentPage, limit]);

  return { users, loadingUsers, errorUsers, currentPage, totalPages, limit, setCurrentPage, fetchUsers };
}
