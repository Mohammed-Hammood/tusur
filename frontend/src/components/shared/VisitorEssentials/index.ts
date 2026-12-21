import dynamic from "next/dynamic";

export const VisitorEssentials = dynamic(()=> import("./VisitorEssentials"))