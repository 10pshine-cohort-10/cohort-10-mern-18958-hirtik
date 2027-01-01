import { expect } from "chai";
import sinon from "sinon";
import type { AddressInfo } from "node:net";
import app from "../src/app";
import { pool } from "../src/config/db";
import * as controller from "../src/controllers/auth.controller";
import { findNotesByUserId } from "../src/repositories/note.repository";

describe("app", () => {
  afterEach(() => sinon.restore());

  it("restricts CORS and hides the server technology", async () => {
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://localhost:${port}/health`);
    server.close();
    expect(response.headers.get("x-powered-by")).to.be.null;
    expect(response.headers.get("access-control-allow-origin")).to.equal("http://localhost:5173");
  });

  it("logout responds with success", () => {
    const res: any = { json: sinon.spy() };
    res.status = sinon.stub().returns(res);
    controller.logout({} as never, res, sinon.spy());
    expect(res.status.calledWith(200)).to.equal(true);
  });

  it("search escapes LIKE wildcards", async () => {
    const execute = sinon.stub(pool, "execute").resolves([[], []] as never);
    await findNotesByUserId(7, "50%");
    expect(JSON.stringify(execute.firstCall.args[1])).to.include("50\\\\%");
  });
});
