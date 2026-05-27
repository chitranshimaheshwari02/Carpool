import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import SearchBar from "@/components/SearchBar";
import RideCard, { RideData } from "@/components/RideCard";
import { Car, Map as MapIcon, List } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import GlobalRideMap from "@/components/GlobalRideMap";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiUrl } from "../apiConfig";


import { calculateDistance, getFairPriceEstimate } from "../utils/fareUtils";
import { formatDate } from "../utils/dateUtils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User as UserIcon, Users2, Clock } from "lucide-react";

const Search = () => {
  const [searchParams] = useSearchParams();
  const [rides, setRides] = useState<RideData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fromQuery = searchParams.get("from") || "";
  const toQuery = searchParams.get("to") || "";
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [timeSlotFilter, setTimeSlotFilter] = useState<string>("all");

  useEffect(() => {
    setIsLoading(true);
    
    let fetchUrl = (fromQuery || toQuery) 
      ? `/api/rides/search?from=${encodeURIComponent(fromQuery)}&to=${encodeURIComponent(toQuery)}`
      : `/api/rides/all?`;

    // If it's the search endpoint, append filters. 
    // If it's the all endpoint, we actually need to use search endpoint to apply filters.
    if (!(fromQuery || toQuery) && (roleFilter !== "all" || genderFilter !== "all" || timeSlotFilter !== "all")) {
      fetchUrl = `/api/rides/search?`;
    }

    if (roleFilter !== "all") {
      fetchUrl += `${fetchUrl.includes('?') ? '&' : '?'}role=${roleFilter}`;
    }
    if (genderFilter !== "all") {
      fetchUrl += `${fetchUrl.includes('?') ? '&' : '?'}gender=${genderFilter}`;
    }
    if (timeSlotFilter !== "all") {
      fetchUrl += `${fetchUrl.includes('?') ? '&' : '?'}timeSlot=${timeSlotFilter}`;
    }

    fetch(getApiUrl(fetchUrl))
      .then(res => res.json())
      .then(data => {
        if (data.rides) {
          const sortedRides = [...data.rides].sort((a: any, b: any) => new Date(a.time).getTime() - new Date(b.time).getTime());
          const mappedRides = sortedRides.map((r: any) => {
            const dateObj = new Date(r.time);
            const driverPrice = r.price;
            
            let priceComparison = undefined;
            if (r.fromCoords && r.toCoords) {
              const distance = calculateDistance(
                r.fromCoords.lat, r.fromCoords.lng,
                r.toCoords.lat, r.toCoords.lng
              );
              const fairPrice = getFairPriceEstimate(distance);
              priceComparison = {
                fairPrice,
                status: driverPrice < fairPrice * 0.8 ? "cheap" : driverPrice > fairPrice * 1.3 ? "premium" : "fair"
              };
            }

            return {
              id: r._id,
              driverName: r.createdBy?.name || "Unknown",
              driverRole: r.createdBy?.role || "student",
              driverGender: r.createdBy?.gender,
              isVerified: true,
              source: r.fromLocation,
              destination: r.toLocation,
              date: formatDate(dateObj),
              time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              availableSeats: r.seatsAvailable,
              totalSeats: r.totalSeats || 4,
              pricePerSeat: driverPrice,
              priceComparison,
              driverId: r.createdBy?._id || r.createdBy || "",
              fromCoords: r.fromCoords,
              toCoords: r.toCoords,
              genderPreference: r.genderPreference,
              timeSlot: r.timeSlot,
              isPassenger: r.requests?.some((req: any) => 
                (req.requester?._id || req.requester) === user?.id && 
                req.status === "accepted"
              )
            };
          });
          setRides(mappedRides);
        }
      })
      .finally(() => setIsLoading(false));
  }, [fromQuery, toQuery, roleFilter, genderFilter, timeSlotFilter]);

  const handleJoinRide = (rideId: string) => {
    navigate(`/ride/${rideId}`);
  };

  return (
    <Layout userName={user?.name || "Guest"}>
      <div className="container px-4 py-8 space-y-8 animate-in fade-in duration-700">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-foreground tracking-tighter">Find your next ride</h1>
          <p className="text-muted-foreground font-medium">Search for verified student and faculty carpools</p>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <SearchBar />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 animate-in fade-in slide-in-from-left-4 duration-700 delay-200">
          <div className="w-full sm:w-48">
            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest ml-1 mb-1.5 block">User Type</span>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="h-12 bg-secondary/50 border-border/50 rounded-2xl font-bold text-xs">
                <div className="flex items-center gap-2">
                  <UserIcon className="h-3.5 w-3.5 text-primary" />
                  <SelectValue placeholder="All Roles" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50 shadow-xl">
                <SelectItem value="all" className="font-bold text-xs">All Roles</SelectItem>
                <SelectItem value="student" className="font-bold text-xs text-emerald-600">Student Only</SelectItem>
                <SelectItem value="faculty" className="font-bold text-xs text-indigo-600">Faculty Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-48">
            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest ml-1 mb-1.5 block">Driver Gender</span>
            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="h-12 bg-secondary/50 border-border/50 rounded-2xl font-bold text-xs">
                <div className="flex items-center gap-2">
                  <Users2 className="h-3.5 w-3.5 text-accent" />
                  <SelectValue placeholder="Any Gender" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50 shadow-xl">
                <SelectItem value="all" className="font-bold text-xs">Any Gender</SelectItem>
                <SelectItem value="male" className="font-bold text-xs text-blue-600">Male Driver</SelectItem>
                <SelectItem value="female" className="font-bold text-xs text-pink-600">Female Driver</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-48">
            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-widest ml-1 mb-1.5 block">Shift Slot</span>
            <Select value={timeSlotFilter} onValueChange={setTimeSlotFilter}>
              <SelectTrigger className="h-12 bg-secondary/50 border-border/50 rounded-2xl font-bold text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  <SelectValue placeholder="Any Shift" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50 shadow-xl">
                <SelectItem value="all" className="font-bold text-xs">Any Shift</SelectItem>
                <SelectItem value="8:00-4:00" className="font-bold text-xs text-amber-600">8:00 AM - 4:00 PM</SelectItem>
                <SelectItem value="9:00-5:00" className="font-bold text-xs text-indigo-600">9:00 AM - 5:00 PM</SelectItem>
                <SelectItem value="10:00-6:00" className="font-bold text-xs text-rose-600">10:00 AM - 6:00 PM</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="text-center py-20 animate-pulse">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 mx-auto mb-4 flex items-center justify-center">
              <Car className="h-6 w-6 text-primary animate-bounce" />
            </div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Searching available rides...</p>
          </div>
        ) : rides.length > 0 ? (
          <Tabs defaultValue="list" className="w-full space-y-6">
            <div className="flex items-center justify-between px-1">
              <div className="space-y-0.5">
                <h2 className="text-xl font-bold text-foreground tracking-tight">
                  {fromQuery || toQuery ? "Search Results" : "Available Rides"}
                </h2>
                <p className="text-xs text-muted-foreground font-medium">
                  {rides.length} {fromQuery || toQuery ? "rides found for your route" : "rides available"}
                </p>
              </div>
              <TabsList className="bg-secondary/50 p-1 rounded-2xl h-11 border border-border/50 backdrop-blur-sm">
                <TabsTrigger value="list" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg h-9 px-4 font-bold text-xs transition-all">
                  <List className="h-3.5 w-3.5 mr-1.5" />
                  List
                </TabsTrigger>
                <TabsTrigger value="map" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg h-9 px-4 font-bold text-xs transition-all">
                  <MapIcon className="h-3.5 w-3.5 mr-1.5" />
                  Map
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="list" className="animate-in fade-in slide-in-from-bottom-4 duration-500 m-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rides.map(ride => (
                  <RideCard key={ride.id} ride={ride} onJoinRide={handleJoinRide} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="map" className="animate-in fade-in slide-in-from-bottom-2 duration-300 m-0">
              <GlobalRideMap rides={rides} onSelectRide={handleJoinRide} />
              <div className="space-y-4 mt-6">
                <h3 className="text-sm font-medium text-muted-foreground">Nearby Rides</h3>
                {rides.map(ride => (
                  <RideCard key={ride.id} ride={ride} onJoinRide={handleJoinRide} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="text-center py-16 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="w-20 h-20 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Car className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">No rides found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto">
              Please try searching with different locations or dates!
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Search;
