import { useState, useEffect } from "react";
import {
  Link2, Copy, Trash2, BarChart3, RefreshCw, Search,
  ExternalLink, TrendingUp, MousePointerClick, Calendar
} from "lucide-react";
import axios from "axios";

// Type Definitions
interface UrlData {
  _id?: string;
  originalUrl: string;
  shortUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
}

interface Stats {
  totalUrls: number;
  totalClicks: number;
  todayUrls: number;
  avgClicks: number;
}

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
}

const API_URL = "https://go.dailylab.xyz";

const URLShortenerApp = () => {
  const [urls, setUrls] = useState<UrlData[]>([]);
  const [originalUrl, setOriginalUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  const [stats, setStats] = useState<Stats>({
    totalUrls: 0,
    totalClicks: 0,
    todayUrls: 0,
    avgClicks: 0
  });

  // Fetch all URLs
  const fetchUrls = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/urls`);

      if (response.data.success) {
        setUrls(response.data.data || []);
        calculateStats(response.data.data || []);
        setError("");
      }
    } catch (err) {
      console.error("Error fetching URLs:", err);
      setError("Failed to load URLs");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Calculate statistics
  const calculateStats = (urlList: UrlData[]) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayCount = urlList.filter(url => {
      const urlDate = new Date(url.createdAt);
      urlDate.setHours(0, 0, 0, 0);
      return urlDate.getTime() === today.getTime();
    }).length;

    const totalClicks = urlList.reduce((sum, url) => sum + url.clicks, 0);
    const avgClicks = urlList.length > 0 ? Math.round(totalClicks / urlList.length) : 0;

    setStats({
      totalUrls: urlList.length,
      totalClicks,
      todayUrls: todayCount,
      avgClicks
    });
  };

  // Create short URL
  const handleCreateUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!originalUrl) {
      setError("Please enter a URL");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/shorten`, {
        originalUrl,
        customCode: customCode || undefined
      });

      if (response.data.success) {
        setSuccess("Short URL created successfully!");
        setOriginalUrl("");
        setCustomCode("");
        fetchUrls();
      } else {
        setError(response.data.error || "Failed to create short URL");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create short URL");
    } finally {
      setLoading(false);
    }
  };

  // Delete URL
  const handleDelete = async (shortCode: string) => {
    if (!window.confirm("Are you sure you want to delete this URL?")) return;

    try {
      const response = await axios.delete(`${API_URL}/urls/${shortCode}`);

      if (response.data.success) {
        setSuccess("URL deleted successfully!");
        fetchUrls();
      } else {
        setError(response.data.error || "Failed to delete URL");
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to delete URL");
    }
  };

  // Copy to clipboard
  const handleCopy = (shortUrl: string, shortCode: string) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedCode(shortCode);
    setTimeout(() => setCopiedCode(""), 2000);
  };

  // Refresh data
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchUrls();
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("");
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Filter URLs
  const filteredUrls = urls.filter(url =>
    url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    url.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Statistics Card Component
  const StatCard = ({ title, value, icon, bgColor, textColor }: StatCardProps) => (
    <div className={`${bgColor} p-5 rounded-md border-2 border-black shadow-[5px_5px_0px_#000] flex flex-col`}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-gray-800 text-sm font-bold">{title}</h3>
        <div className={`${textColor}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-50 p-6">
      <div className="w-full  mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg border-2 border-black shadow-[4px_4px_0px_#000]">
                <Link2 className="w-8 h-8 text-white" />
              </div>
              URL Shortener
            </h1>
            <p className="text-gray-600 mt-2">Create and manage your short links</p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="bg-blue-600 text-white px-5 py-3 rounded-md border-2 border-black flex items-center 
            justify-center gap-2 hover:bg-blue-700 transition-all shadow-[5px_5px_0px_#000] 
            hover:shadow-[3px_3px_0px_#000] font-bold text-sm w-fit disabled:opacity-50"
          >
            <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="bg-red-50 border-2 border-red-500 text-red-700 px-4 py-3 rounded-md shadow-[3px_3px_0px_#000]">
            <p className="font-bold">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-2 border-green-500 text-green-700 px-4 py-3 rounded-md shadow-[3px_3px_0px_#000]">
            <p className="font-bold">{success}</p>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total URLs"
            value={stats.totalUrls}
            icon={<Link2 size={24} />}
            bgColor="bg-blue-100"
            textColor="text-blue-600"
          />
          <StatCard
            title="Total Clicks"
            value={stats.totalClicks}
            icon={<MousePointerClick size={24} />}
            bgColor="bg-purple-100"
            textColor="text-purple-600"
          />
          <StatCard
            title="Today's URLs"
            value={stats.todayUrls}
            icon={<TrendingUp size={24} />}
            bgColor="bg-green-100"
            textColor="text-green-600"
          />
          <StatCard
            title="Avg Clicks"
            value={stats.avgClicks}
            icon={<BarChart3 size={24} />}
            bgColor="bg-yellow-100"
            textColor="text-yellow-600"
          />
        </div>

        {/* Create URL Form */}
        <div className="bg-white rounded-md border-2 border-black shadow-[8px_8px_0px_#000] p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Link2 className="w-6 h-6 text-blue-600" />
            Create Short URL
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Original URL *
              </label>
              <input
                type="url"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com/very/long/url"
                className="w-full px-4 py-3 border-2 border-black rounded-md focus:outline-none 
                shadow-[3px_3px_0px_#000] font-medium"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateUrl(e);
                  }
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Custom Code (Optional)
              </label>
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="mylink (3-12 characters)"
                pattern="[a-zA-Z0-9]{3,12}"
                className="w-full px-4 py-3 border-2 border-black rounded-md focus:outline-none 
                shadow-[3px_3px_0px_#000] font-medium"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateUrl(e);
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty for auto-generated code</p>
            </div>

            <button
              onClick={handleCreateUrl}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-md border-2 border-black 
              hover:bg-blue-700 transition-all shadow-[5px_5px_0px_#000] hover:shadow-[3px_3px_0px_#000] 
              font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create Short URL"}
            </button>
          </div>
        </div>

        {/* URLs List */}
        <div className="bg-white rounded-md border-2 border-black shadow-[8px_8px_0px_#000] overflow-hidden">
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h3 className="text-xl font-bold">Your Short URLs</h3>

              <div className="relative w-full md:w-64">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="w-4 h-4 text-gray-600" />
                </div>
                <input
                  type="search"
                  className="block w-full pl-10 px-3 py-3 border-2 border-black rounded-md 
                  focus:outline-none text-sm shadow-[3px_3px_0px_#000]"
                  placeholder="Search URLs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              {loading && !refreshing ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, index) => (
                    <div key={index} className="animate-pulse p-4 bg-gray-50 rounded-md border-2 border-gray-200">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : filteredUrls.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <div className="bg-blue-100 p-6 rounded-full mb-4 border-2 border-black">
                    <Link2 className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">No URLs found</h3>
                  <p className="text-gray-600 max-w-md">
                    {searchTerm ? "No URLs match your search." : "Create your first short URL to get started!"}
                  </p>
                </div>
              ) : (
                filteredUrls.map((url) => (
                  <div
                    key={url._id}
                    className="p-4 border-2 border-black rounded-md shadow-[4px_4px_0px_#000] 
                    hover:shadow-[2px_2px_0px_#000] transition-all bg-white"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3 mb-2">
                          <ExternalLink className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-500 font-medium mb-1">Original URL:</p>
                            <a
                              href={url.originalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-gray-900 font-medium hover:text-blue-600 break-all"
                            >
                              {url.originalUrl}
                            </a>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 mb-3">
                          <Link2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-sm text-gray-500 font-medium mb-1">Short URL:</p>
                            <a
                              href={url.shortUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 font-bold hover:text-blue-700 break-all"
                            >
                              {url.shortUrl}
                            </a>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <MousePointerClick className="w-4 h-4" />
                            <span className="font-bold">{url.clicks}</span>
                            <span>clicks</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(url.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCopy(url.shortUrl, url.shortCode)}
                          className="px-4 py-2 bg-green-600 text-white rounded-md border-2 border-black 
                          hover:bg-green-700 transition-all shadow-[3px_3px_0px_#000] 
                          hover:shadow-[2px_2px_0px_#000] font-bold text-sm flex items-center gap-2"
                        >
                          <Copy className="w-4 h-4" />
                          {copiedCode === url.shortCode ? "Copied!" : "Copy"}
                        </button>

                        <button
                          onClick={() => handleDelete(url.shortCode)}
                          className="px-4 py-2 bg-red-600 text-white rounded-md border-2 border-black 
                          hover:bg-red-700 transition-all shadow-[3px_3px_0px_#000] 
                          hover:shadow-[2px_2px_0px_#000] font-bold text-sm flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default URLShortenerApp;