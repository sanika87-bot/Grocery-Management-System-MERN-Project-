import { useState } from "react";
import Budget from "./Budget";
import Expenses from "./Expenses";
import Inventory from "./Inventory";

const views = [
  { id: "inventory", label: "Inventory" },
  { id: "expenses", label: "Expenses" },
  { id: "budget", label: "Budget" },
];

function Module3App() {
  const [activeView, setActiveView] = useState("inventory");

  return (
    <div className="min-h-screen bg-emerald-50 text-gray-900">
      <header className="bg-emerald-950 text-white shadow-lg">
        <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-bold sm:text-2xl">Grocery Management</h1>
            </div>
          </div>
          <p className="text-sm text-emerald-100">Stock, spending, and monthly budget</p>
        </div>
        <nav aria-label="Module navigation" className="border-t border-emerald-800">
          <div className="mx-auto flex max-w-screen-2xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
            {views.map((view) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setActiveView(view.id)}
                aria-current={activeView === view.id ? "page" : undefined}
                className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  activeView === view.id
                    ? "bg-emerald-100 text-emerald-950"
                    : "text-emerald-100 hover:bg-emerald-900"
                }`}
              >
                {view.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-screen-2xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
        {activeView === "inventory" && <Inventory />}
        {activeView === "expenses" && <Expenses />}
        {activeView === "budget" && <Budget />}
      </div>
    </div>
  );
}

export default Module3App;