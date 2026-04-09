/**
 * AdminUsers — view all registered users.
 *
 * Shows a table of every user that has registered on the platform.
 * Displays: display name, principal ID, registration date, and admin badge.
 * Access is guarded — non-admins are redirected to home.
 */

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ShieldCheck, Users } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { PageLoader } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBackend } from "../hooks/useBackend";
import { formatTimestamp } from "../types";
import type { UserProfile } from "../types";

// ─── Admin guard hook ─────────────────────────────────────────────────────────

function useAdminCheck() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<boolean>({
    queryKey: ["amIAdmin"],
    queryFn: async () => (actor ? actor.amIAdmin() : false),
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 60_000,
  });
}

// ─── All users ────────────────────────────────────────────────────────────────

function useAllUsers() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<UserProfile[]>({
    queryKey: ["admin", "users"],
    queryFn: async () => (actor ? actor.listAllUsers() : []),
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 20_000,
  });
}

// ─── Helper: initials from display name ──────────────────────────────────────

function getInitials(name: string): string {
  return (
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AdminUsers() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing } = useAuth();

  const { data: isAdmin, isLoading: checkingAdmin } = useAdminCheck();
  const { data: users, isLoading: loadingUsers } = useAllUsers();

  // Redirect non-admin users back to home
  useEffect(() => {
    if (!checkingAdmin && isAuthenticated && isAdmin === false) {
      navigate({ to: "/" });
    }
  }, [isAdmin, checkingAdmin, isAuthenticated, navigate]);

  if (isInitializing || checkingAdmin) {
    return <PageLoader label="Verifying admin access..." />;
  }

  if (!isAuthenticated || isAdmin === false) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center">
          <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-2" />
          <p className="font-display font-semibold text-foreground">
            Access Denied
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const adminCount = users?.filter((u) => u.isAdmin).length ?? 0;
  const regularCount = (users?.length ?? 0) - adminCount;

  return (
    <div className="bg-background min-h-full">
      {/* Breadcrumb navigation bar */}
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="container mx-auto flex items-center gap-2 text-sm flex-wrap">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <Link
            to="/admin"
            className="font-display font-semibold text-foreground hover:text-primary transition-colors"
            data-ocid="admin-breadcrumb-link"
          >
            Admin Panel
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">Users</span>
        </div>
      </div>

      {/* Page header */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-display font-bold text-foreground">
            Registered Users
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {users
              ? `${users.length} total · ${adminCount} admin${adminCount !== 1 ? "s" : ""} · ${regularCount} regular user${regularCount !== 1 ? "s" : ""}`
              : "Loading…"}
          </p>
        </div>
      </div>

      {/* User table */}
      <div className="container mx-auto px-4 py-8">
        <Card className="border border-border overflow-hidden bg-card">
          {loadingUsers ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : !users || users.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="admin-users-empty"
            >
              <Users className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="font-display font-semibold text-foreground">
                No users yet
              </p>
              <p className="text-sm text-muted-foreground">
                Users appear here once they register on the site.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/40 border-b border-border text-left">
                    <th className="px-4 py-3 font-display font-semibold text-foreground">
                      User
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground hidden md:table-cell">
                      Principal ID
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground hidden sm:table-cell">
                      Registered
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground text-right">
                      Role
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, i) => (
                    <motion.tr
                      key={user.principal.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                      data-ocid="admin-user-row"
                    >
                      {/* Avatar + display name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="h-9 w-9 flex-shrink-0">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-display font-semibold">
                              {getInitials(user.displayName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-foreground truncate">
                            {user.displayName || "Anonymous"}
                          </span>
                        </div>
                      </td>

                      {/* Principal — truncated on medium+ screens */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <code className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded font-mono">
                          {user.principal.toString().slice(0, 27)}…
                        </code>
                      </td>

                      {/* Registration date */}
                      <td className="px-4 py-3 text-muted-foreground text-xs hidden sm:table-cell">
                        {formatTimestamp(user.registeredAt)}
                      </td>

                      {/* Role badge */}
                      <td className="px-4 py-3 text-right">
                        {user.isAdmin ? (
                          <Badge className="bg-primary/15 text-primary border border-primary/30 text-xs">
                            <ShieldCheck className="h-3 w-3 mr-1" />
                            Admin
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">
                            User
                          </Badge>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
