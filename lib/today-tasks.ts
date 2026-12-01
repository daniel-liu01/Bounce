export type TodayTask = {
  id: string;
  name: string;
  color: string;
  ink: string;
};

export const todayTasks: TodayTask[] = [
  { id: "read", name: "Read", color: "#713D01", ink: "#FFFFFF" },
  { id: "dentist", name: "Dentist", color: "#FF0000", ink: "#FFFFFF" },
  { id: "call-dad", name: "Call Dad", color: "#EAE83C", ink: "#33433E" },
  { id: "swimming", name: "Swimming", color: "#63D31D", ink: "#33433E" },
  { id: "grocery", name: "Grocery", color: "#114CFD", ink: "#FFFFFF" },
];
