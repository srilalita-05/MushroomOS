import React, { useState } from "react";
import { 
  Truck, User, Calendar, MapPin, Fuel, ShieldAlert, Plus, 
  Trash2, Edit3, CheckCircle, RefreshCw, Star, Compass
} from "lucide-react";

interface FleetVehicle {
  id: string;
  vehicleNumber: string;
  vehicleType: string;
  assignedDriver: string;
  availability: "Available" | "In-Transit" | "Maintenance";
  currentLocation: string;
  fuelLevel: number; // percentage
  nextService: string;
  lastMaintenance: string;
}

interface FleetDriver {
  id: string;
  name: string;
  licenseNumber: string;
  licenseExpiry: string;
  assignedVehicle: string;
  attendance: "Present" | "Absent" | "On-Leave";
  totalTrips: number;
  rating: number; // out of 5
}

interface LogisticsProps {
  currentUser: any;
  onAddLog: (action: string, module: string, details: string) => void;
}

export default function Logistics({ currentUser, onAddLog }: LogisticsProps) {
  const [activeTab, setActiveTab] = useState<"vehicles" | "drivers">("vehicles");

  // Mock fleet databases
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([
    { id: "fv_1", vehicleNumber: "HR-55-A-4122", vehicleType: "10-Wheeler Tipper", assignedDriver: "Ramesh Yadav", availability: "Available", currentLocation: "Yard Area 3", fuelLevel: 75, nextService: "2026-07-15", lastMaintenance: "2026-05-10" },
    { id: "fv_2", vehicleNumber: "UP-16-T-8890", vehicleType: "6-Wheeler Dumper", assignedDriver: "Sukhwinder Singh", availability: "In-Transit", currentLocation: "State Highway 4, 12km out", fuelLevel: 42, nextService: "2026-07-20", lastMaintenance: "2026-06-01" },
    { id: "fv_3", vehicleNumber: "DL-1GB-5561", vehicleType: "Tractor Trolley", assignedDriver: "Manpreet Singh", availability: "Maintenance", currentLocation: "Service Bay B", fuelLevel: 10, nextService: "2026-06-27", lastMaintenance: "2026-06-25" }
  ]);

  const [drivers, setDrivers] = useState<FleetDriver[]>([
    { id: "fd_1", name: "Ramesh Yadav", licenseNumber: "DL-1420180029312", licenseExpiry: "2031-10-12", assignedVehicle: "HR-55-A-4122", attendance: "Present", totalTrips: 142, rating: 4.8 },
    { id: "fd_2", name: "Sukhwinder Singh", licenseNumber: "PB-1220150992381", licenseExpiry: "2028-04-05", assignedVehicle: "UP-16-T-8890", attendance: "Present", totalTrips: 204, rating: 4.9 },
    { id: "fd_3", name: "Manpreet Singh", licenseNumber: "HR-2620200118821", licenseExpiry: "2026-07-01", assignedVehicle: "DL-1GB-5561", attendance: "Present", totalTrips: 88, rating: 4.5 }
  ]);

  // Form states for Add Vehicle
  const [vehNum, setVehNum] = useState("");
  const [vehType, setVehType] = useState("10-Wheeler Tipper");
  const [vehDriver, setVehDriver] = useState("");
  const [vehLocation, setVehLocation] = useState("Hangar Bin A3");

  // Form states for Add Driver
  const [drvName, setDrvName] = useState("");
  const [drvLicense, setDrvLicense] = useState("");
  const [drvExpiry, setDrvExpiry] = useState("2030-01-01");
  const [drvVehicle, setDrvVehicle] = useState("");

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehNum) {
      alert("Please provide the registration number.");
      return;
    }

    const newV: FleetVehicle = {
      id: "fv_" + Date.now(),
      vehicleNumber: vehNum,
      vehicleType: vehType,
      assignedDriver: vehDriver || "Unassigned",
      availability: "Available",
      currentLocation: vehLocation || "Main Yard",
      fuelLevel: 100,
      nextService: "2026-08-01",
      lastMaintenance: new Date().toISOString().substring(0, 10)
    };

    setVehicles(prev => [...prev, newV]);
    onAddLog(
      "FLEET_VEHICLE_ADD",
      "Logistics",
      `Registered new fleet vehicle ${vehNum} (${vehType}) assigned to ${newV.assignedDriver}.`
    );

    setVehNum("");
    alert(`Success: Fleet Vehicle ${newV.vehicleNumber} has been added!`);
  };

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drvName || !drvLicense) {
      alert("Please enter driver name and license details.");
      return;
    }

    const newD: FleetDriver = {
      id: "fd_" + Date.now(),
      name: drvName,
      licenseNumber: drvLicense,
      licenseExpiry: drvExpiry,
      assignedVehicle: drvVehicle || "None",
      attendance: "Present",
      totalTrips: 0,
      rating: 5.0
    };

    setDrivers(prev => [...prev, newD]);
    onAddLog(
      "FLEET_DRIVER_ADD",
      "Logistics",
      `Registered driver ${drvName} with license ${drvLicense}.`
    );

    setDrvName("");
    setDrvLicense("");
    alert(`Success: Driver ${newD.name} registered.`);
  };

  const handleDeleteVehicle = (id: string, num: string) => {
    if (confirm(`Remove vehicle ${num} from active fleet?`)) {
      setVehicles(prev => prev.filter(x => x.id !== id));
      onAddLog("FLEET_VEHICLE_DELETE", "Logistics", `Removed vehicle ${num} from system.`);
    }
  };

  const handleDeleteDriver = (id: string, name: string) => {
    if (confirm(`Remove driver ${name} from system registries?`)) {
      setDrivers(prev => prev.filter(x => x.id !== id));
      onAddLog("FLEET_DRIVER_DELETE", "Logistics", `Removed driver ${name} from registers.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-5 bg-white border border-slate-200 rounded-xl shadow-xs">
        <span className="text-[10px] font-mono text-slate-400 tracking-wider block uppercase">Logistics &gt; Fleet Registry</span>
        <h1 className="text-xl font-display font-black tracking-tight text-slate-900 mt-1">Vehicle &amp; Driver Fleet Command</h1>
        <p className="text-xs text-slate-500 mt-0.5">Control facility logistics, monitor live locations, track scheduled maintenance (Module 13), and coordinate driver licenses &amp; attendance (Module 14).</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("vehicles")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "vehicles" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Vehicle Management (M13)
        </button>
        <button
          onClick={() => setActiveTab("drivers")}
          className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
            activeTab === "drivers" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-850"
          }`}
        >
          Driver Directory (M14)
        </button>
      </div>

      {/* VEHICLES TAB */}
      {activeTab === "vehicles" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Vehicle Form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-1">
              Add Fleet Vehicle
            </h3>

            <form onSubmit={handleAddVehicle} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Vehicle Registration Number</label>
                <input
                  type="text"
                  placeholder="e.g. MH-12-RE-4921"
                  value={vehNum}
                  onChange={(e) => setVehNum(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono font-bold text-slate-800 focus:outline-brand-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Vehicle Type</label>
                <select
                  value={vehType}
                  onChange={(e) => setVehType(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800"
                >
                  <option value="10-Wheeler Tipper">10-Wheeler Tipper</option>
                  <option value="6-Wheeler Dumper">6-Wheeler Dumper</option>
                  <option value="Tractor Trolley">Tractor Trolley</option>
                  <option value="Front End Loader">Front End Loader</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Assigned Driver</label>
                <select
                  value={vehDriver}
                  onChange={(e) => setVehDriver(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800"
                >
                  <option value="">-- Choose registered driver --</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Current Yard Location</label>
                <input
                  type="text"
                  placeholder="e.g. Parking Lot F2"
                  value={vehLocation}
                  onChange={(e) => setVehLocation(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-lg text-xs"
              >
                Register Fleet Asset
              </button>
            </form>
          </div>

          {/* Vehicles List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3">
              Fleet Registrations &amp; Live Locations
            </h3>

            <div className="space-y-4">
              {vehicles.map(v => {
                const isAvailable = v.availability === "Available";
                const isMaintenance = v.availability === "Maintenance";

                return (
                  <div key={v.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <Truck className="h-4.5 w-4.5 text-brand-600" />
                        <span className="font-black text-slate-800 font-mono">{v.vehicleNumber}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          isAvailable 
                            ? "bg-emerald-100 text-emerald-800" 
                            : isMaintenance 
                              ? "bg-red-100 text-red-800" 
                              : "bg-blue-100 text-blue-800"
                        }`}>
                          {v.availability}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-slate-500">
                        <div><b>Type:</b> {v.vehicleType}</div>
                        <div><b>Driver:</b> {v.assignedDriver}</div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          <span className="truncate max-w-[150px]"><b>Loc:</b> {v.currentLocation}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Fuel className="h-3.5 w-3.5 text-slate-400" />
                          <span><b>Fuel:</b> {v.fuelLevel}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div className="text-[10px] text-right text-slate-400 font-mono hidden md:block">
                        <div>Next Svc: {v.nextService}</div>
                        <div>Last Maint: {v.lastMaintenance}</div>
                      </div>

                      <button
                        onClick={() => handleDeleteVehicle(v.id, v.vehicleNumber)}
                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Delete Vehicle"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DRIVERS TAB */}
      {activeTab === "drivers" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Driver Form */}
          <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3 mb-1">
              Add Fleet Driver
            </h3>

            <form onSubmit={handleAddDriver} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Driver's Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Harpreet Singh"
                  value={drvName}
                  onChange={(e) => setDrvName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-brand-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Heavy Vehicle License No.</label>
                <input
                  type="text"
                  placeholder="e.g. DL-122019488"
                  value={drvLicense}
                  onChange={(e) => setDrvLicense(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">License Expiry Date</label>
                <input
                  type="date"
                  value={drvExpiry}
                  onChange={(e) => setDrvExpiry(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Assign Permanent Truck</label>
                <select
                  value={drvVehicle}
                  onChange={(e) => setDrvVehicle(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-white text-slate-800"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.vehicleNumber}>{v.vehicleNumber} ({v.vehicleType})</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 rounded-lg text-xs"
              >
                Register Fleet Driver
              </button>
            </form>
          </div>

          {/* Drivers List */}
          <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
            <h3 className="font-display font-black text-sm text-slate-900 border-b border-slate-100 pb-3">
              Registered Operators &amp; Licenses
            </h3>

            <div className="space-y-4">
              {drivers.map(d => {
                const isLicenseExpired = new Date(d.licenseExpiry).getTime() < new Date().getTime();

                return (
                  <div key={d.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <User className="h-4.5 w-4.5 text-brand-600" />
                        <span className="font-black text-slate-850">{d.name}</span>
                        <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {d.attendance}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-slate-500">
                        <div><b>License:</b> <span className="font-mono">{d.licenseNumber}</span></div>
                        <div className="flex items-center gap-1.5">
                          <b>Expiry:</b>
                          <span className={`font-mono ${isLicenseExpired ? "text-red-600 font-bold" : ""}`}>
                            {d.licenseExpiry}
                          </span>
                        </div>
                        <div><b>Assigned Truck:</b> <span className="font-mono">{d.assignedVehicle}</span></div>
                        <div><b>Trips:</b> {d.totalTrips} Completed</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="h-4.5 w-4.5 fill-current" />
                        <span className="font-bold text-xs text-slate-800">{d.rating}</span>
                      </div>

                      <button
                        onClick={() => handleDeleteDriver(d.id, d.name)}
                        className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded"
                        aria-label="Delete Driver"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
