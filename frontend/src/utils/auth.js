export const roleLinks = {
  admin: [
    { label: 'Admin Panel', path: '/admin' },
    { label: 'Inventory', path: '/manager' },
    { label: 'Viewer Dashboard', path: '/viewer' }
  ],
  manager: [
    { label: 'Inventory', path: '/manager' },
    { label: 'Viewer Dashboard', path: '/viewer' }
  ],
  viewer: [
    { label: 'Viewer Dashboard', path: '/viewer' }
  ]
};

export const canAccess = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};
