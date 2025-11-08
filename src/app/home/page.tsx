import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle, BarChart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function page() {
  
  return (
    <div className="outer-layout">
      <div className="inner-layout">
        <main className="max-w-5xl mx-auto space-y-24 bg-transparent">
          <section className="text-center flex flex-col gap-8">
            <div className="flex items-center justify-center gap-4">
              <Image src="/logo.png" width={48} height={48} alt="logo" />
              <span className="text-3xl font-bold">PlanEase</span>
            </div>
            <h1 className="text-5xl max-sm:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-secondary to-accent">
              Intelligent Task Scheduling for Peak Productivity
            </h1>
            <p className="text-xl max-sm:text-md text-muted max-w-2xl mx-auto py-4">
              PlanEase optimizes your workload with advanced scheduling
              algorithms. Boost productivity, reduce stress, and achieve more with
              our intelligent task management system.
            </p>
            <Link href="/auth/register" passHref className="py-4">
              <Button size="lg" className="text-lg px-8 py-6">
                Get Started
              </Button>
            </Link>
          </section>

          <section className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col gap-6 p-8 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-1">
              <Calendar className="h-16 w-16 text-secondary " />
              <h2 className="text-2xl font-semibold ">Smart Scheduling</h2>
              <p className="text-muted text-lg">
                Automatically distribute tasks based on deadlines, importance, and
                your workload.
              </p>
            </div>
            <div className="flex flex-col gap-6 p-8 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-1">
              <CheckCircle className="h-16 w-16 text-accent " />
              <h2 className="text-2xl font-semibold ">Accuracy Tracking</h2>
              <p className="text-muted text-lg">
                Monitor your task completion accuracy and receive personalized
                insights.
              </p>
            </div>
            <div className="flex flex-col gap-6 p-8 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-1">
              <BarChart className="h-16 w-16 text-purple-500 " />
              <h2 className="text-2xl font-semibold ">Adaptive Learning</h2>
              <p className="text-muted text-lg">
                Our AI adjusts future schedules based on your performance and
                habits.
              </p>
            </div>
          </section>

          <section className="text-center flex flex-col gap-24 py-16">
            <h2 className="text-4xl font-bold">How PlanEase Works</h2>
            <div className="flex flex-col md:flex-row justify-center items-center space-y-12 md:space-y-0 md:space-x-16">
              <div className="flex-1 max-w-xs flex flex-col gap-6">
                <div className="bg-secondary/20 rounded-full w-24 h-24 flex items-center justify-center mx-auto">
                  <span className="text-3xl font-bold text-secondary">1</span>
                </div>
                <h3 className="text-2xl font-semibold">Input Your Tasks</h3>
                <p className="text-muted text-lg">
                  Enter task details, deadlines, and expected time taken.
                </p>
              </div>
              <div className="flex-1 max-w-xs flex flex-col gap-6">
                <div className="bg-accent/20 rounded-full w-24 h-24 flex items-center justify-center mx-auto">
                  <span className="text-3xl font-bold text-accent">2</span>
                </div>
                <h3 className="text-2xl font-semibold">Smart Optimization</h3>
                <p className="text-muted text-lg">
                  Our algorithm creates a balanced, stress-free schedule.
                </p>
              </div>
              <div className="flex-1 max-w-xs flex flex-col gap-6">
                <div className="bg-purple-500/20 rounded-full w-24 h-24 flex items-center justify-center mx-auto">
                  <span className="text-3xl font-bold text-purple-500 dark:text-purple-400">
                    3
                  </span>
                </div>
                <h3 className="text-2xl font-semibold">Track & Improve</h3>
                <p className="text-muted text-lg">
                  Monitor your progress and watch your productivity soar.
                </p>
              </div>
            </div>
          </section>

          <section className="text-center flex flex-col gap-12 py-16">
            <div className="flex flex-col gap-6">
              <h2 className="text-4xl font-bold">
                Ready to Boost Your Productivity?
              </h2>
              <p className="text-xl text-muted">
                Join thousands of users who have transformed their work habits
                with PlanEase.
              </p>
            </div>
            <Link href="/auth/register" passHref>
              <Button className="text-lg px-8 py-6">Register</Button>
            </Link>
          </section>
        </main>
      </div>
    </div>
  );
}
