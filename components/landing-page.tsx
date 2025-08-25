"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  MessageCircle,
  Shield,
  Clock,
  Users,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CountingNumbers } from "@/components/counting-numbers";
import { FloatingIcons } from "@/components/floating-icons";

export function LandingPage() {
  const features = [
    {
      icon: Search,
      title: "Easy Discovery",
      description:
        "Browse through lost and found items with powerful search and filtering options.",
    },
    {
      icon: MessageCircle,
      title: "Direct Communication",
      description:
        "Chat directly with item owners through our secure messaging system.",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description:
        "Your personal information is protected with enterprise-grade security.",
    },
    {
      icon: Clock,
      title: "Real-time Updates",
      description:
        "Get instant notifications when someone responds to your posts.",
    },
  ];

  const categories = [
    { name: "Electronics", color: "bg-blue-100 text-blue-800" },
    { name: "Clothing", color: "bg-purple-100 text-purple-800" },
    { name: "Books", color: "bg-green-100 text-green-800" },
    { name: "Accessories", color: "bg-yellow-100 text-yellow-800" },
    { name: "Documents", color: "bg-red-100 text-red-800" },
    { name: "Other", color: "bg-gray-100 text-gray-800" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 relative">
      <FloatingIcons count={15} />
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-xl font-bold text-blue-600">
              VIT Lost & Found
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <Badge className="bg-blue-100 text-blue-800 mb-4">
              Connecting the VIT Community
            </Badge>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight"
            >
              Lost Something?
              <br />
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
                className="text-blue-600"
              >
                {"Find It Here.".split("").map((char, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: 0.05,
                      delay: 0.6 + index * 0.05, // Staggered delay for typing effect
                    }}
                  >
                    {char}
                  </motion.span>
                ))}
              </motion.span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
              className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed"
            >
              VIT Lost & Found helps students and staff reconnect with their
              lost belongings through our secure, easy-to-use platform designed
              specifically for our campus community.
            </motion.p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-lg px-8 py-3"
              >
                Start Searching
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 py-3 bg-transparent"
              >
                I Have an Account
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                <CountingNumbers value={1000} suffix="+" />
              </div>
              <div className="text-gray-600">Items Reunited</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                <CountingNumbers value={500} suffix="+" />
              </div>
              <div className="text-gray-600">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                <CountingNumbers value={24} suffix="/7" />
              </div>
              <div className="text-gray-600">Always Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our platform makes it simple to report lost items and help others
              find what they're looking for.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="text-center hover:shadow-lg transition-shadow duration-200"
              >
                <CardContent className="pt-8 pb-6">
                  <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            What Can You Find?
          </h2>
          <p className="text-xl text-gray-600 mb-12">
            From electronics to textbooks, we help you find all kinds of lost
            items.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category, index) => (
              <Badge
                key={index}
                variant="secondary"
                className={`${category.color} text-lg px-4 py-2`}
              >
                {category.name}
              </Badge>
            ))}
          </div>

          <div className="bg-blue-50 rounded-2xl p-8">
            <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Join the VIT Community
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Be part of a helpful community where students and staff work
              together to reunite people with their lost belongings.
            </p>
            <Link href="/auth/signup">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Get Started Today
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-xl font-bold text-blue-400 mb-4">
                VIT Lost & Found
              </div>
              <p className="text-gray-400 leading-relaxed">
                Connecting the VIT community through a secure and efficient lost
                and found platform.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2">
                <Link
                  href="/auth/login"
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Create Account
                </Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <div className="space-y-2">
                <p className="text-gray-400">Need help? Contact us at:</p>
                <p className="text-blue-400">support@vitlostandfound.com</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>
              &copy; 2024 VIT Lost & Found. Made with care for the VIT
              community.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
