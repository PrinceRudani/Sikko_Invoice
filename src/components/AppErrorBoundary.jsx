import { Component } from "react";

export default class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("App render error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-xl border border-red-100 bg-white p-6 shadow-sm">
            <h1 className="text-lg font-bold text-red-600 mb-2">Page failed to load</h1>
            <p className="text-sm text-gray-600 mb-4">
              A runtime error stopped this page from rendering.
            </p>
            <pre className="max-h-48 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-white whitespace-pre-wrap">
              {this.state.error?.message || String(this.state.error)}
            </pre>
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
