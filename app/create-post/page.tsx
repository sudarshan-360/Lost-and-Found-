"use client";

import type React from "react";

import { createClient } from "@/lib/supabase/client";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const categories = [
  { value: "electronics", label: "Electronics" },
  { value: "clothing", label: "Clothing" },
  { value: "books", label: "Books" },
  { value: "accessories", label: "Accessories" },
  { value: "documents", label: "Documents" },
  { value: "other", label: "Other" },
];

const vitBuildings = [
  "Dr. M.G.R. Block",
  "Silver Jubilee Tower (SJT)",
  "Technology Tower (TT)",
  "Sir M. Vishweshwaraiah Block (SMV)",
  "G.D. Naidu Block (GDN)",
  "Gandhi Block",
  "Centre for Biomedical Research (CBMR)",
  "Centre for Disaster Mitigation and Management (CDMM)",
  "Central Library",
  "Anna Auditorium",
  "Dr. M. Channa Reddy Auditorium",
  "Dr. Ambedkar Auditorium",
  "Kamaraj Auditorium",
  "Era Sezhiyan Auditorium",
  "Other (specify)",
];

export default function CreatePostPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState<"lost" | "found">("lost");
  const [selectedBuilding, setSelectedBuilding] = useState(""); // New state for dropdown
  const [otherLocationInput, setOtherLocationInput] = useState(""); // New state for other location text input
  const [_location, _setLocation] = useState(""); // This will be the final location sent to DB
  const [dateLostFound, setDateLostFound] = useState<Date>();
  const [contactInfo, setContactInfo] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      let imageUrl = null;

      // Upload image if provided
      if (image) {
        const fileExt = image.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { data: _uploadData, error: uploadError } = await supabase.storage
          .from("Posts")
          .upload(fileName, image);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("Posts").getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      // Determine final location to save
      const finalLocation =
        selectedBuilding === "Other (specify)"
          ? otherLocationInput
          : selectedBuilding;
      if (!finalLocation) {
        throw new Error("Location is required.");
      }

      // Create post
      const { error: insertError } = await supabase.from("posts").insert({
        user_id: user.id,
        title,
        description,
        category,
        type,
        location: finalLocation,
        date_lost_found: dateLostFound?.toISOString().split("T")[0],
        contact_info: contactInfo,
        image_url: imageUrl,
      });

      if (insertError) throw insertError;

      router.push("/feed");
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Create New Post
            </CardTitle>
            <CardDescription>
              Help the VIT community by posting about lost or found items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Post Type */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Post Type</Label>
                <RadioGroup
                  value={type}
                  onValueChange={(value) => setType(value as "lost" | "found")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="lost" id="lost" />
                    <Label htmlFor="lost">Lost Item</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="found" id="found" />
                    <Label htmlFor="found">Found Item</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder={`${
                    type === "lost" ? "Lost" : "Found"
                  }: Brief description of the item`}
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide detailed description including color, brand, distinctive features, etc."
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select
                  value={selectedBuilding}
                  onValueChange={setSelectedBuilding}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a building or specify" />
                  </SelectTrigger>
                  <SelectContent>
                    {vitBuildings.map((building) => (
                      <SelectItem key={building} value={building}>
                        {building}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedBuilding === "Other (specify)" && (
                  <Input
                    id="otherLocation"
                    placeholder="Please specify the exact location"
                    value={otherLocationInput}
                    onChange={(e) => setOtherLocationInput(e.target.value)}
                    required
                    className="mt-2"
                  />
                )}
              </div>

              {/* Date */}
              <div className="space-y-2">
                <Label>Date {type === "lost" ? "Lost" : "Found"}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dateLostFound && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateLostFound ? (
                        format(dateLostFound, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={dateLostFound}
                      onSelect={setDateLostFound}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Contact Info */}
              <div className="space-y-2">
                <Label htmlFor="contactInfo">Contact Information</Label>
                <Input
                  id="contactInfo"
                  placeholder="Phone number or email for contact"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="image">Image (Optional)</Label>
                <div className="flex items-center justify-center w-full">
                  <label
                    htmlFor="image"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-4 text-gray-500" />
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Click to upload</span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PNG, JPG or JPEG (MAX. 5MB)
                      </p>
                    </div>
                    <input
                      id="image"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>

                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creating Post..." : "Create Post"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
