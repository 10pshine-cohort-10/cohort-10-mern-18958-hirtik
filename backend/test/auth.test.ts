import { expect } from "chai";
import sinon from "sinon";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../src/config/db";
import * as users from "../src/repositories/user.repository";
import * as service from "../src/services/auth.service";
import * as controller from "../src/controllers/auth.controller";
import { authMiddleware } from "../src/middleware/auth.middleware";
import { errorHandler } from "../src/middleware/errorHandler";

const user = { id: 7, name: "T", email: "t@x.com", created_at: new Date(0) };
const input = { name: "T", email: "t@x.com", password: "password123" };
const res = () => {
  const r: any = { status: sinon.stub(), json: sinon.stub(), headersSent: false };
  r.status.returns(r);
  return r;
};

describe("auth", () => {
  before(() => { process.env.JWT_SECRET = "test-secret"; });
  afterEach(() => sinon.restore());

  it("signup hashes the password and returns a token", async () => {
    sinon.stub(users, "findUserByEmail").resolves(null);
    const create = sinon.stub(users, "createUser").resolves(user as never);
    const result = await service.signup(input);
    expect(create.firstCall.args[2]).to.not.equal(input.password);
    expect(jwt.verify(result.token, "test-secret")).to.include({ userId: 7 });
  });

  it("signup rejects a duplicate email", async () => {
    sinon.stub(users, "findUserByEmail").resolves(user as never);
    const error = await service.signup(input).catch((e) => e);
    expect(error.statusCode).to.equal(409);
  });

  it("login accepts the right password and rejects a wrong one", async () => {
    const password_hash = await bcrypt.hash(input.password, 4);
    sinon.stub(users, "findUserByEmail").resolves({ ...user, password_hash } as never);
    expect((await service.login(input)).user.id).to.equal(7);
    const error = await service.login({ ...input, password: "nope" }).catch((e) => e);
    expect(error.statusCode).to.equal(401);
  });

  it("getMe rejects an unknown user", async () => {
    sinon.stub(users, "findPublicUserById").resolves(null);
    const error = await service.getMe(1).catch((e) => e);
    expect(error.statusCode).to.equal(401);
  });

  it("data access maps duplicate entries to a conflict", async () => {
    sinon.stub(pool, "execute").rejects(Object.assign(new Error("dup"), { code: "ER_DUP_ENTRY" }));
    const error = await users.createUser("T", "t@x.com", "hash").catch((e) => e);
    expect(error.statusCode).to.equal(409);
  });

  it("controller validates signup input", async () => {
    const next = sinon.spy();
    await controller.signup({ body: { ...input, password: "short" } } as never, res(), next);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });

  it("middleware rejects a missing token", () => {
    const next = sinon.spy();
    authMiddleware({ headers: {}, header: () => undefined, get: () => undefined } as never, res(), next);
    expect(next.firstCall.args[0].statusCode).to.equal(401);
  });

  it("error handler hides internal details", () => {
    const response = res();
    errorHandler(new Error("secret detail"), { method: "GET" } as never, response, sinon.spy());
    expect(response.status.calledWith(500)).to.equal(true);
    expect(response.json.firstCall.args[0].error.message).to.equal("Internal server error");
  });
});
