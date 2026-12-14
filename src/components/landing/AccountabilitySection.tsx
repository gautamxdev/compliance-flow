import { Upload, CheckCircle2, Clock, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { getIndianFinancialYear } from "@/lib/indianFy";
import { DAY_MS, HOUR_MS, formatActivityTime, formatActivityTimestamp } from "@/lib/activityTime";

type ActivityStatus = "filed" | "pending" | "neutral";

export type ActivityAction = "uploaded" | "marked as filed" | "created task" | "assigned to";

/**
 * Row accent follows what the action means: only a filing is "filed", a newly
 * created filing task is still open work, and uploads/assignments are neutral.
 */
export const ACTIVITY_STATUS: Record<ActivityAction, ActivityStatus> = {
  uploaded: "neutral",
  "marked as filed": "filed",
  "created task": "pending",
  "assigned to": "neutral",
};

type Activity = {
  id: number;
  user: string;
  action: ActivityAction;
  target: string;
  /** When the sample action happened, relative to the date the section renders for. */
  at: Date;
  client: string;
};

/** Sample audit-trail rows; FY-scoped targets track the current Indian FY. */
export function getAccountabilityActivities(date: Date = new Date()): Activity[] {
  const { label: fy } = getIndianFinancialYear(date);
  return [
    {
      id: 1,
      user: "Rahul M.",
      action: "uploaded",
      target: `Balance Sheet - ${fy}`,
      at: new Date(date.getTime() - 2 * HOUR_MS),
      client: "Sharma Enterprises",
    },
    {
      id: 2,
      user: "Priya K.",
      action: "marked as filed",
      target: "GST R1 - October",
      at: new Date(date.getTime() - DAY_MS),
      client: "Patel Industries",
    },
    {
      id: 3,
      user: "Amit S.",
      action: "created task",
      target: `ITR Filing - ${fy}`,
      at: new Date(date.getTime() - 2 * DAY_MS),
      client: "Kumar & Sons",
    },
    {
      id: 4,
      user: "Rahul M.",
      action: "assigned to",
      target: "Tax Audit Review",
      at: new Date(date.getTime() - 3 * DAY_MS),
      client: "Sharma Enterprises",
    },
  ];
}

/** How often the relative Recent Activity labels are refreshed while the page is open. */
const ACTIVITY_TIME_REFRESH_MS = 60_000;

const AccountabilitySection = () => {
  const { ref, visible } = useInView();
  const reduceMotion = usePrefersReducedMotion();
  // The sample actions happened relative to when the section first rendered, so
  // their timestamps are fixed from then on instead of sliding along with "now".
  const [mountedAt] = useState(() => new Date());
  const [activities] = useState(() => getAccountabilityActivities(mountedAt));
  // "Now" moves on, so labels like "2 hours ago" keep ageing on a page left open.
  const [now, setNow] = useState(mountedAt);

  useEffect(() => {
    const sync = () => setNow(new Date());
    const timer = window.setInterval(sync, ACTIVITY_TIME_REFRESH_MS);
    // Background tabs throttle timers, so catch up as soon as the tab is shown again.
    const onVisibility = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const getRowBorderColor = (status: ActivityStatus) => {
    switch (status) {
      case "filed": return "border-green-500";
      case "pending": return "border-amber-500";
      default: return "border-slate-400";
    }
  };

  const getActionIcon = (action: ActivityAction) => {
    switch (action) {
      case "uploaded":
        return <Upload className="w-4 h-4 text-yellow-500" />;
      case "marked as filed":
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case "created task":
        return <Clock className="w-4 h-4 text-indigo-500" />;
      case "assigned to":
        return <UserPlus className="w-4 h-4 text-purple-500" />;
    }
  };

  return (
    <section
      id="accountability"
      aria-labelledby="accountability-heading"
      className="scroll-mt-24 py-20 md:py-28 bg-muted/30 border-t border-divider">
      <div className="container mx-auto px-6">
        <div 
          ref={ref}
          className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
        >
          {/* Text Content - Static */}
          <div>
            <h2
              id="accountability-heading"
              className="text-3xl md:text-4xl font-semibold tracking-tight mb-4"
            >
              Know exactly who did what — always
            </h2>
            <p className="text-text-secondary text-lg mb-8">
              Every upload, edit, and filing is logged. See which employee handled which task. Stop dependency on memory or verbal updates.
            </p>
            <ul className="space-y-4 mt-6">
              <li className="flex items-start gap-3">
                <span className="relative flex h-2 w-2 mt-2" aria-hidden="true">
                  {!reduceMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-100 [animation-delay:1000ms]"></span>
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                </span>
                <span className="text-text-secondary">
                  Complete audit trail for every action
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="relative flex h-2 w-2 mt-2" aria-hidden="true">
                  {!reduceMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-100 [animation-delay:1000ms]"></span>
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                </span>
                <span className="text-text-secondary">
                  Employee-wise work attribution
                </span>
              </li>

              <li className="flex items-start gap-3">
                <span className="relative flex h-2 w-2 mt-2" aria-hidden="true">
                  {!reduceMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-100 [animation-delay:1000ms]"></span>
                  )}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                </span>
                <span className="text-text-secondary">
                  Historical records accessible anytime
                </span>
              </li>
            </ul>
          </div>

          {/* Activity Log Mockup */}
          <div 
            className={`bg-card rounded-xl border border-border overflow-hidden shadow-sm transition-all duration-500 ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
            }`}
          >
            <div className="px-5 py-4 border-b border-divider bg-muted/30">
              <h3 id="accountability-activity-heading" className="font-medium text-sm">Recent Activity</h3>
            </div>
            <ul className="divide-y divide-divider" aria-labelledby="accountability-activity-heading">
              {activities.map((activity, index) => (
                <li
                  key={activity.id}
                  data-status={ACTIVITY_STATUS[activity.action]}
                  className={
                    reduceMotion
                      ? "group relative flex items-start gap-4 px-5 py-4 hover:bg-muted/40"
                      : "group relative flex items-start gap-4 px-5 py-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-[2px] hover:bg-muted/40 hover:shadow-md"
                  }
                  style={reduceMotion ? undefined : { transitionDelay: `${index * 100}ms` }}
                >
                  {/* Hover Left Border */}
                  <div aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-[2px] ${getRowBorderColor(ACTIVITY_STATUS[activity.action])} opacity-0 group-hover:opacity-100 transition-opacity`} />
                  
                  <div className="flex-1 min-w-0 flex gap-3">
                    <div
                      aria-hidden="true"
                      className={
                        reduceMotion
                          ? "mt-0.5 flex-shrink-0"
                          : "mt-0.5 flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                      }
                    >
                      {getActionIcon(activity.action)}
                    </div>
                    <div>
                      <p className="text-sm transition-colors duration-300 group-hover:text-foreground">
                        <span className="font-medium">{activity.user}</span>{" "}
                        <span className="text-text-secondary">{activity.action}</span>{" "}
                        <span className="font-medium">{activity.target}</span>
                      </p>
                      <p className="text-xs text-text-tertiary mt-1">
                        {activity.client} ·{" "}
                        <time
                          dateTime={activity.at.toISOString()}
                          title={formatActivityTimestamp(activity.at)}
                        >
                          {formatActivityTime(activity.at, now)}
                        </time>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccountabilitySection;