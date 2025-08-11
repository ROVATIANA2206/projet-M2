import { useEffect, useState } from "react";
import { Users, Clock, CheckCircle, XCircle, Trash2, UserCheck, AlertCircle, Search, Filter } from "lucide-react";
import useAxiosWithAuth from "../hooks/useAxiosWithAuth";

export default function UserManagement() {
  const api = useAxiosWithAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    api.get("/accounts/admin/users/")
      .then((res) => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur API users:", err);
        setLoading(false);
      });
  }, []);

  const pendingUsers = users.filter(u => u.status === "pending");
  const confirmedUsers = users.filter(u => u.status !== "pending");

  // Fonctions originales inchangées
  function handleValidate(userId) {
    api.post(`/accounts/admin/users/${userId}/validate/`)
      .then(() => {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: "active" } : u));
      });
  }

  function handleDelete(userId) {
    api.delete(`/accounts/admin/users/${userId}/`)
      .then(() => {
        setUsers(prev => prev.filter(u => u.id !== userId));
        setShowDeleteConfirm(null);
      })
      .catch(err => {
        console.error("Erreur lors de la suppression :", {
          status: err.response?.status,
          data: err.response?.data,
          headers: err.response?.headers,
          message: err.message,
        });
        alert("Échec de la suppression.");
      });
  }

  // Filtrage pour la recherche
  const filteredPendingUsers = pendingUsers.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  ).filter(user => filterRole === "all" || user.role === filterRole);

  const filteredConfirmedUsers = confirmedUsers.filter(user => 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  ).filter(user => filterRole === "all" || user.role === filterRole);

  const uniqueRoles = [...new Set(users.map(u => u.role))];

  const StatCard = ({ title, count, icon: Icon, color }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{count}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );

  const UserCard = ({ user, isPending }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="font-semibold text-gray-900">{user.username}</h3>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              user.status === "pending" 
                ? "bg-yellow-100 text-yellow-800"
                : "bg-green-100 text-green-800"
            }`}>
              {user.status === "pending" ? "En attente" : "Actif"}
            </span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            <p><span className="font-medium">Email:</span> {user.email}</p>
            <p><span className="font-medium">Rôle:</span> {user.role}</p>
          </div>
        </div>
        
        <div className="flex space-x-2 ml-4">
          {isPending && (
            <button
              onClick={() => handleValidate(user.id)}
              className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <UserCheck size={16} className="mr-1" />
              Valider
            </button>
          )}
          
          <button
            onClick={() => setShowDeleteConfirm(user.id)}
            className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
          >
            <Trash2 size={16} className="mr-1" />
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des utilisateurs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
                <p className="text-sm text-gray-600">Ministère des Mines - Madagascar</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Utilisateurs"
            count={users.length}
            icon={Users}
            color="bg-blue-600"
          />
          <StatCard
            title="En Attente"
            count={pendingUsers.length}
            icon={Clock}
            color="bg-yellow-600"
          />
          <StatCard
            title="Actifs"
            count={confirmedUsers.length}
            icon={CheckCircle}
            color="bg-green-600"
          />
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher par nom, email ou rôle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">Tous les rôles</option>
                {uniqueRoles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pending Users Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <h2 className="text-lg font-semibold text-gray-900">Utilisateurs à confirmer</h2>
            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-medium">
              {filteredPendingUsers.length}
            </span>
          </div>
          
          {filteredPendingUsers.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">Aucun utilisateur en attente de validation.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPendingUsers.map((user) => (
                <UserCard key={user.id} user={user} isPending={true} />
              ))}
            </div>
          )}
        </div>

        {/* Active Users Section */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <h2 className="text-lg font-semibold text-gray-900">Tous les utilisateurs</h2>
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
              {filteredConfirmedUsers.length}
            </span>
          </div>
          
          {filteredConfirmedUsers.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">Aucun utilisateur actif trouvé.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredConfirmedUsers.map((user) => (
                <UserCard key={user.id} user={user} isPending={false} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center space-x-3 mb-4">
              <XCircle className="h-6 w-6 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}