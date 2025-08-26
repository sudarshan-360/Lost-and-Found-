"use client";

import { createClient } from "@/lib/supabase/client";
import { Navigation } from "@/components/navigation";
import { ProfileHeader } from "@/components/profile-header";
import { UserPosts } from "@/components/user-posts";
import { EditProfileDialog } from "@/components/edit-profile-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { redirect } from "next/navigation";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

interface Post {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "lost" | "found";
  location: string;
  date_lost_found: string;
  image_url: string | null;
  status: string;
  created_at: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        redirect("/auth/login");
        return;
      }

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Fetch user's posts
      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (postsError) throw postsError;
      setPosts(postsData || []);
    } catch (error: unknown) {
      console.error(
        "Error fetching profile data:",
        error instanceof Error ? error.message : JSON.stringify(error)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileUpdate = (updatedProfile: Profile) => {
    setProfile(updatedProfile);
    setShowEditDialog(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-background">
        <Navigation />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto dark:border-primary" />
            <p className="mt-2 text-gray-600 dark:text-muted-foreground">
              Loading profile...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto p-6">
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-red-600 dark:text-destructive-foreground">
                Error loading profile
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const activePosts = posts.filter((post) => post.status === "active");
  const resolvedPosts = posts.filter((post) => post.status === "resolved");

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background">
      <Navigation />
      <div className="max-w-6xl mx-auto p-6">
        {/* Profile Header */}
        <div className="mb-8">
          <ProfileHeader profile={profile} postsCount={posts.length} />
          <div className="mt-4 flex gap-3">
            <Button onClick={() => setShowEditDialog(true)} variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Profile Content */}
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2 dark:bg-muted dark:text-muted-foreground dark:border-border">
            <TabsTrigger
              value="active"
              className="dark:text-foreground dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
            >
              Active Posts ({activePosts.length})
            </TabsTrigger>
            <TabsTrigger
              value="resolved"
              className="dark:text-foreground dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
            >
              Resolved Posts ({resolvedPosts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6">
            <UserPosts posts={activePosts} onPostUpdate={fetchProfileData} />
          </TabsContent>

          <TabsContent value="resolved" className="mt-6">
            <UserPosts
              posts={resolvedPosts}
              onPostUpdate={fetchProfileData}
              showResolvedActions={false}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Profile Dialog */}
      <EditProfileDialog
        profile={profile}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onProfileUpdate={handleProfileUpdate}
      />
    </div>
  );
}
