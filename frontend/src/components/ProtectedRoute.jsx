// import { useSelector } from 'react-redux';
// import { Navigate, Outlet } from 'react-router-dom';

// export const AdminRoute = () => {
//   const { user } = useSelector((state) => state.auth);
//   const isAdmin = user?.role === 'admin' || user?.role === 'admin1';
  
//   return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
// };

// export const StudentRoute = () => {
//   const { user } = useSelector((state) => state.auth);
  
//   return user?.role === 'student' ? <Outlet /> : <Navigate to="/login" replace />;
// };

// export const PublicRoute = () => {
//   const { user } = useSelector((state) => state.auth);
  
//   return !user ? <Outlet /> : <Navigate to="/" replace />;
// };