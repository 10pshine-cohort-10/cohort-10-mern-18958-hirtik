import { expect } from "chai";
import sinon from "sinon";
import { pool } from "../src/config/db";
import * as repo from "../src/repositories/note.repository";
import * as service from "../src/services/note.service";
import * as controller from "../src/controllers/note.controller";

const row = { id: 1, user_id: 7, title: "A", content: null, created_at: new Date(0), updated_at: new Date(0) };

describe("notes", () => {
  afterEach(() => sinon.restore());

  it("data access scopes queries to the owner", async () => {
    const execute = sinon.stub(pool, "execute").resolves([[], []] as never);
    await repo.findNotesByUserId(7);
    expect(execute.firstCall.args[0]).to.include("user_id = ?");
    expect(execute.firstCall.args[1]).to.deep.equal([7]);
  });

  it("service maps rows to API shape", async () => {
    sinon.stub(repo, "findNotesByUserId").resolves([row] as never);
    const [note] = await service.listNotes(7);
    expect(note).to.include({ id: 1, content: "", createdAt: "1970-01-01T00:00:00.000Z" });
  });

  it("service rejects a missing note", async () => {
    sinon.stub(repo, "findNoteByIdAndUserId").resolves(null);
    const error = await service.getNoteById(9, 7).catch((e) => e);
    expect(error.statusCode).to.equal(404);
  });

  it("controller rejects an empty title", async () => {
    const next = sinon.spy();
    await controller.createNote({ user: { id: 7 }, body: { title: " " } } as never, {} as never, next);
    expect(next.firstCall.args[0].statusCode).to.equal(400);
  });
});
