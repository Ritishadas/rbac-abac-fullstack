export const roleLinks = {
  admin: [
    { label: 'Admin Panel', path: '/admin' },
    { label: 'Inventory', path: '/manager' },
    { label: 'Viewer Mode', path: '/viewer' }
  ],
  manager: [
    { label: 'Inventory', path: '/manager' },
    { label: 'Viewer Mode', path: '/viewer' }
  ],
  viewer: [
    { label: 'Inventory', path: '/viewer' }
  ]
};

export const canAccess = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};
