import React from "react";
import clsx from "clsx";

type Props = { children: React.ReactNode; className?: string };

export const Card: React.FC<Props> = ({ children, className = "" }) => (
  <div className={clsx("bg-white rounded-2xl shadow-sm ring-1 ring-slate-200", className)}>{children}</div>
);
export const CardHeader: React.FC<Props> = ({ children, className = "" }) => (
  <div className={clsx("p-4 sm:p-6 pb-2", className)}>{children}</div>
);
export const CardTitle: React.FC<Props> = ({ children, className = "" }) => (
  <div className={clsx("text-base font-semibold text-slate-900", className)}>{children}</div>
);
export const CardContent: React.FC<Props> = ({ children, className = "" }) => (
  <div className={clsx("p-4 sm:p-6 pt-2", className)}>{children}</div>
);

export default Card;
