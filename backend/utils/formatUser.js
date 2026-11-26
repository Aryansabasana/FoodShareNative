// Formats a Mongoose User document into a safe public object without password.
function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    address: user.address,
    profileImage: user.profileImage || '',
    organizationName: user.organizationName || '',
    isVerified: Boolean(user.isVerified),
    createdAt: user.createdAt,
  };
}

module.exports = formatUser;
