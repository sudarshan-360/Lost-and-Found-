"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Phone, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

interface ProfileHeaderProps {
  profile: Profile;
  postsCount: number;
}

export function ProfileHeader({ profile, postsCount }: ProfileHeaderProps) {
  const initials = profile.full_name
    .split(" ")
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <Avatar className="h-20 w-20">
            <AvatarFallback className="text-xl font-semibold bg-blue-100 text-blue-600 dark:bg-primary/20 dark:text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* Profile Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2 dark:text-foreground">
              {profile.full_name}
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 dark:text-primary" />
                <span>{profile.email}</span>
              </div>

              {profile.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 dark:text-primary" />
                  <span>{profile.phone}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 dark:text-primary" />
                <span>
                  Joined{" "}
                  {profile.created_at &&
                  !isNaN(new Date(profile.created_at).getTime())
                    ? format(new Date(profile.created_at), "MMM yyyy")
                    : "N/A"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 dark:text-primary" />
                <span>{postsCount} posts created</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
