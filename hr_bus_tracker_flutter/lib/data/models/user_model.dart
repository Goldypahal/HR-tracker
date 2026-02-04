class User {
  final String id;
  final String name;
  final String? email;
  final String? phoneNumber;
  final String? picture;
  final String role; // 'user' or 'admin'

  User({
    required this.id,
    required this.name,
    this.email,
    this.phoneNumber,
    this.picture,
    this.role = 'user',
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String?,
      phoneNumber: json['phoneNumber'] as String?,
      picture: json['picture'] as String?,
      role: json['role'] as String? ?? 'user',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'phoneNumber': phoneNumber,
      'picture': picture,
      'role': role,
    };
  }
}
