import { PrismaClient } from "../generated/prisma";
import { hash } from "bcrypt";


const prisma = new PrismaClient();

async function main() {
    const passwordAdmin = await hash("admin", 10);
    const passwordUser = await hash("user", 10);

    const [john, jane] = await prisma.$transaction(
        async (prisma) => {
            const john = await prisma.user.create({
                data: {
                    username: "John Doe",
                    email: "john@mail.com",
                    passwordHash: passwordAdmin,
                    Admin : {
                        create: {
                            role: "ADMIN"
                        }
                    }
                },
            });
            const jane = await prisma.user.create({
                data: {
                    username: "Jane Smith",
                    email: "jane@mail.com",
                    passwordHash: passwordUser
                },
            });
            return [john, jane];
        }

    )
    console.log({ john, jane });
}
main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });