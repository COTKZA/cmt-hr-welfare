import { Navigate, Outlet, useLocation } from "react-router";
import QueryBoundary from "@/components/common/QueryBoundary";
import { useMe } from "@/hooks/useAuth";
import { can, type Permission } from "@/utils/permissions";

/** Redirects to /login when signed out and to /forbidden without permission. */
export default function RequireRole({
  permission,
}: {
  permission?: Permission;
}) {
  const me = useMe();
  const { pathname, search } = useLocation();

  return (
    <QueryBoundary query={me}>
      {(user) => {
        if (!user) {
          return (
            <Navigate
              to="/login"
              replace
              state={{ from: `${pathname}${search}` }}
            />
          );
        }
        if (permission && !can(user.role, permission)) {
          return <Navigate to="/forbidden" replace />;
        }
        return <Outlet />;
      }}
    </QueryBoundary>
  );
}
