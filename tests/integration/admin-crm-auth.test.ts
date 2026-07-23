import { GET as getCustomers } from "@/app/api/admin/customers/route";
import { GET as getCustomerDetail } from "@/app/api/admin/customers/[id]/route";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";

jest.mock("next-auth", () => {
  return {
    __esModule: true,
    getServerSession: jest.fn(),
    default: jest.fn(() => () => ({})),
  };
});

jest.mock("@/lib/prisma", () => ({
  user: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
  },
}));

describe("Admin CRM Auth & Retrieval", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/admin/customers", () => {
    it("should return 401 if user is not authenticated", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);

      const res = await getCustomers();
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.error).toBe("Unauthorized");
    });

    it("should return 401 if user is authenticated but not an admin", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: "user123", role: "user" },
      });

      const res = await getCustomers();
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.error).toBe("Unauthorized");
    });

    it("should return customer list if user is an admin", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: "admin123", role: "admin" },
      });

      const mockUsers = [
        {
          id: "customer1",
          name: "John Doe",
          email: "john@example.com",
          phone: "0812345678",
          avatarUrl: null,
          createdAt: new Date(),
          _count: { orders: 2 },
        },
      ];

      (prisma.user.findMany as jest.Mock).mockResolvedValueOnce(mockUsers);

      const res = await getCustomers();
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveLength(1);
      expect(data[0].email).toBe("john@example.com");
      expect(data[0]._count.orders).toBe(2);
    });
  });

  describe("GET /api/admin/customers/[id]", () => {
    it("should return 401 if user is not authenticated", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce(null);

      const req = new Request("http://localhost/api/admin/customers/customer1");
      const res = await getCustomerDetail(req, { params: Promise.resolve({ id: "customer1" }) });
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.error).toBe("Unauthorized");
    });

    it("should return 401 if user is authenticated but not an admin", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: "user123", role: "user" },
      });

      const req = new Request("http://localhost/api/admin/customers/customer1");
      const res = await getCustomerDetail(req, { params: Promise.resolve({ id: "customer1" }) });
      expect(res.status).toBe(401);
    });

    it("should return 404 if customer is not found", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: "admin123", role: "admin" },
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(null);

      const req = new Request("http://localhost/api/admin/customers/nonexistent");
      const res = await getCustomerDetail(req, { params: Promise.resolve({ id: "nonexistent" }) });
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.error).toBe("Customer not found");
    });

    it("should return full customer details + orders if user is an admin", async () => {
      (getServerSession as jest.Mock).mockResolvedValueOnce({
        user: { id: "admin123", role: "admin" },
      });

      const mockCustomer = {
        id: "customer1",
        name: "John Doe",
        email: "john@example.com",
        phone: "0812345678",
        avatarUrl: null,
        createdAt: new Date(),
        street: "123 Coffee Rd",
        city: "Bangkok",
        state: "Bangkok",
        country: "Thailand",
        zip: "10110",
        orders: [],
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(mockCustomer);

      const req = new Request("http://localhost/api/admin/customers/customer1");
      const res = await getCustomerDetail(req, { params: Promise.resolve({ id: "customer1" }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.email).toBe("john@example.com");
      expect(data.street).toBe("123 Coffee Rd");
    });
  });
});
