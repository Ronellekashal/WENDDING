"""Invitations « couple » : nouveau type et prénom du conjoint

Revision ID: 0004
Revises: 0003
"""
import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("guests", sa.Column("partner_first_name", sa.String(80), nullable=True))
    op.drop_constraint("invitation_kind", "invitations", type_="check")
    op.create_check_constraint(
        "invitation_kind", "invitations", "kind IN ('individual', 'couple', 'family')"
    )


def downgrade() -> None:
    op.execute("UPDATE invitations SET kind = 'individual' WHERE kind = 'couple'")
    op.drop_constraint("invitation_kind", "invitations", type_="check")
    op.create_check_constraint(
        "invitation_kind", "invitations", "kind IN ('individual', 'family')"
    )
    op.drop_column("guests", "partner_first_name")
