export const roleLinks = {
  admin: [
    { label: 'Admin Page', path: '/admin' },
    { label: 'Manager Page', path: '/manager' },
    { label: 'Viewer Page', path: '/viewer' }
  ],
  manager: [
    { label: 'Manager Page', path: '/manager' },
    { label: 'Viewer Page', path: '/viewer' }
  ],
  viewer: [
    { label: 'Viewer Page', path: '/viewer' }
  ]
};

export const canAccess = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole);
};
